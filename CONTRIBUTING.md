# Contributing to VisionStock / Cómo Contribuir

Thank you for your interest! / ¡Gracias por tu interés!

---

## English

### How to Contribute

1. **Fork** the repository
2. **Create a branch** for your feature or bugfix:
   ```bash
   git checkout -b feature/my-feature
   # or
   git checkout -b fix/my-bugfix
   ```
3. **Make your changes** — follow the existing code style
4. **Test** your changes locally (see Quick Start in README)
5. **Commit** with a clear message:
   ```bash
   git commit -m "feat: add camera auto-capture mode"
   # or
   git commit -m "fix: handle empty product catalog gracefully"
   ```
6. **Push** and open a **Pull Request**

### Branch Naming

| Prefix | Use case |
|---|---|
| `feature/` | New functionality |
| `fix/` | Bug fixes |
| `docs/` | Documentation only |
| `refactor/` | Code improvements (no new features) |
| `chore/` | Tooling, deps, CI |

### Commit Messages

We follow [Conventional Commits](https://conventionalcommits.org):
- `feat:` new feature
- `fix:` bug fix
- `docs:` documentation
- `style:` formatting (no logic change)
- `refactor:` code restructure
- `perf:` performance improvement

### Code Style

- **Backend:** Follow PEP 8, add type hints, keep routers focused
- **Frontend:** TypeScript strict, use the `brand.ts` config for all user-facing text
- **No hardcoded strings** — new UI text goes through `brand.ts`
- **No API keys** in code — always use environment variables

### Reporting Bugs

Open an Issue with:
- Steps to reproduce
- Expected vs actual behavior
- Backend Python version, Node version
- OS

---

## Español

### Cómo Contribuir

1. **Fork** del repositorio
2. **Crear una rama** para tu funcionalidad o corrección:
   ```bash
   git checkout -b feature/mi-funcionalidad
   ```
3. **Hacer los cambios** manteniendo el estilo del código existente
4. **Probar** localmente (ver Inicio Rápido en el README)
5. **Commit** con mensaje claro:
   ```bash
   git commit -m "feat: agregar modo de captura automática"
   ```
6. **Push** y abrir un **Pull Request**

### Reglas Importantes

- ❌ **Nunca** subas archivos `.env` con API keys reales
- ❌ **Nunca** comitees la base de datos (`*.db`) ni el directorio `uploads/`
- ✅ El `.gitignore` ya está configurado para excluir estos archivos
- ✅ Todo texto visible en la UI debe ir en `frontend/src/config/brand.ts`

### ¿Tenés ideas para nuevas funcionalidades?

Abrí un Issue explicando tu idea antes de implementarla.  
¡Las contribuciones son bienvenidas!
