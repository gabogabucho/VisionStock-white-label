import io
import base64
import traceback
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from database import get_db
from models import Product
from schemas import DetectionResult
from config import settings
import google.generativeai as genai
import PIL.Image
import json
import re

router = APIRouter(prefix="/api/ai", tags=["IA / Detección"])

MODELO_GEMINI = "gemini-2.5-flash"


def _build_catalog_text(products: list[Product]) -> str:
    lines = []
    for p in products:
        desc = p.descripcion or "sin descripción"
        lines.append(f"- {p.nombre}: {desc}")
    return "\n".join(lines) if lines else "Sin productos registrados aún."


def _parse_detections(text: str) -> dict[str, int]:
    text = re.sub(r"```(?:json)?\s*", "", text).strip("`").strip()
    match = re.search(r"\{[^{}]+\}", text, re.DOTALL)
    if match:
        try:
            data = json.loads(match.group())
            return {k: int(v) for k, v in data.items() if isinstance(v, (int, float))}
        except Exception:
            pass
    result = {}
    for line in text.splitlines():
        m = re.match(r"[-*]?\s*(.+?):\s*(\d+)", line.strip())
        if m:
            result[m.group(1).strip()] = int(m.group(2))
    return result


@router.post("/detectar", response_model=DetectionResult)
async def detectar_bombones(
    imagen: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    if not settings.GEMINI_API_KEY:
        raise HTTPException(
            status_code=503,
            detail="GEMINI_API_KEY no configurada en el archivo .env.",
        )

    products = db.query(Product).filter(Product.activo == True).all()
    if not products:
        raise HTTPException(
            status_code=400,
            detail="No hay productos en el catálogo. Creá al menos un tipo de bombón en el panel admin primero.",
        )
    catalog_text = _build_catalog_text(products)

    img_bytes = await imagen.read()
    if len(img_bytes) > 10 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Imagen demasiado grande (máx 10 MB)")

    # Convertir a PIL Image (más compatible con la SDK)
    try:
        pil_image = PIL.Image.open(io.BytesIO(img_bytes))
        # Convertir a RGB si es necesario (RGBA, CMYK, etc.)
        if pil_image.mode not in ("RGB", "L"):
            pil_image = pil_image.convert("RGB")
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"No se pudo leer la imagen: {e}")

    prompt = f"""Sos un sistema de reconocimiento de bombones de chocolatería.

Catálogo de productos disponibles:
{catalog_text}

Analizá la imagen y contá cuántos bombones de CADA tipo del catálogo podés identificar.

Respondé ÚNICAMENTE con un JSON válido, usando los nombres exactos del catálogo:
{{"NombreProducto1": cantidad1, "NombreProducto2": cantidad2}}

Solo incluí productos que veas en la imagen. Si no reconocés ninguno, respondé con {{}}."""

    try:
        genai.configure(api_key=settings.GEMINI_API_KEY)
        model = genai.GenerativeModel(MODELO_GEMINI)
        response = model.generate_content([prompt, pil_image])
        raw = response.text if response.text else "{}"

    except Exception as e:
        err = str(e)
        # Log completo en la terminal del backend para diagnóstico
        print(f"\n[GEMINI ERROR] {err}\n")
        traceback.print_exc()

        if "RESOURCE_EXHAUSTED" in err or "429" in err or "quota" in err.lower():
            raise HTTPException(status_code=503, detail="Cuota de Gemini agotada. Revisá tus límites en aistudio.google.com.")
        if "API_KEY_INVALID" in err or "400 API key" in err:
            raise HTTPException(status_code=503, detail=f"API key inválida: {err[:150]}")
        # Para cualquier otro error: mostrar el mensaje real
        raise HTTPException(status_code=503, detail=f"Error de Gemini: {err[:300]}")

    detecciones = _parse_detections(raw)

    return DetectionResult(
        detecciones=detecciones,
        modelo_usado=MODELO_GEMINI,
        confianza="Alta" if detecciones else "Sin detecciones",
        raw_response=raw,
    )
