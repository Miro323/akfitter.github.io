# AK Bathrooms and Kitchens — Astro + Tailwind CSS + Docker + Caddy (Hetzner Cloud)

## Rozwój lokalny

```bash
npm install
npm run dev
```

Lokalny test gotowego, utwardzonego obrazu Dockerowego (nieuprzywilejowany użytkownik `appuser`, port `8080`, system plików `read-only`):

```bash
docker build -t ak-bathrooms:local .
docker run --rm --read-only --tmpfs /tmp --cap-drop=ALL --security-opt=no-new-privileges:true -p 8080:8080 ak-bathrooms:local
```

Strona będzie dostępna pod `http://localhost:8080`, a healthcheck pod `http://localhost:8080/healthz`.

---

## Szybki darmowy hosting testowy na GitHub Pages

Repozytorium ma gotowy workflow `.github/workflows/pages.yml`, który automatycznie dopasowuje ścieżkę bazową (`BASE_PATH`) i publikuje stronę przy każdym pushu na `main`:

1. Utwórz publiczne repozytorium na GitHubie (darmowy GitHub Pages działa na repo publicznych) i wypchnij kod na gałąź `main`.
2. Wejdź w **Settings → Pages → Build and deployment → Source** i wybierz **GitHub Actions**.
3. Workflow **Deploy to GitHub Pages (Preview)** uruchomi się automatycznie (albo odpal go ręcznie w zakładce **Actions**) i poda gotowy adres `https://<twój-user>.github.io/<nazwa-repo>/`.

*(Workflow Hetznera `.github/workflows/deploy.yml` jest obecnie przełączony na ręczny `workflow_dispatch`, żeby nie zgłaszał błędów przed konfiguracją VPS-a.)*

---

## Jednorazowa konfiguracja VPS na Hetzner Cloud

1. **Utwórz serwer** w Hetzner Cloud (Ubuntu 24.04 LTS, np. `CX22` dla `x86_64` albo `CAX11` dla `ARM64` — przy ARM zmień `platforms: linux/arm64` w `.github/workflows/deploy.yml`).
2. **Podłącz domenę:** ustaw rekord DNS `A` (i opcjonalnie `AAAA`) na adres IP serwera.
3. **Firewall (Hetzner Firewall lub UFW):** otwórz wyłącznie porty `22` (SSH), `80` (HTTP), `443/tcp` i `443/udp` (HTTPS + HTTP/3).
4. **Hardening SSH:** wyłącz logowanie hasłem (`PasswordAuthentication no`) i korzystaj z dedykowanego użytkownika (np. `deploy` w grupie `docker`) zamiast `root`.
5. **Zainstaluj Dockera** na serwerze (`docker-ce` + `docker-compose-plugin`).
6. **Utwórz plik `/opt/site/.env`** na serwerze na podstawie `deploy/.env.example`:

```bash
mkdir -p /opt/site
cat > /opt/site/.env <<'EOF'
SITE_DOMAIN=twojadomena.pl
IMAGE_NAME=ghcr.io/twoj-user/twoje-repo:latest
EOF
```

7. **Jeśli repozytorium jest prywatne:** zaloguj raz Dockera na serwerze do GHCR (token PAT z uprawnieniem `read:packages`):

```bash
echo "TWÓJ_PAT" | docker login ghcr.io -u TWOJ_USER --password-stdin
```

---

## Sekrety w GitHub Actions

W ustawieniach repozytorium (`Settings → Secrets and variables → Actions`) dodaj:

- `VPS_HOST` — adres IP lub domena serwera Hetzner
- `VPS_USER` — użytkownik SSH z dostępem do Dockera (np. `deploy`)
- `VPS_SSH_KEY` — prywatny klucz SSH (klucz publiczny dodaj do `~/.ssh/authorized_keys` na serwerze)
- `VPS_KNOWN_HOSTS` — przypięty klucz publiczny hosta VPS (wygenerujesz go lokalnie poleceniem `ssh-keyscan -H <IP_VPS>`)

Po skonfigurowaniu sekretów każdy `git push` na `main` zbuduje obraz, wypchnie go do GHCR i zaktualizuje kontener na Hetznerze.

---

## Bezpieczeństwo (OWASP Top 10 Hardening)

- **Self-hosted fonts** (`@fontsource`) — zero zewnętrznych połączeń do Google Fonts (zgodność z UK GDPR i ścisłe CSP).
- **Ścisłe nagłówki HTTP** w `deploy/Caddyfile.web` i `deploy/Caddyfile`: `Content-Security-Policy` (bez `unsafe-inline`), `Strict-Transport-Security` (HSTS), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Permissions-Policy`, `COOP`, `CORP`, brak nagłówka `Server`.
- **Utwardzone kontenery:** `USER appuser` (non-root), `read_only: true`, `cap_drop: [ALL]`, `no-new-privileges:true`, limity pamięci/PID oraz rotacja logów Dockera.
- **Bezpieczny CI/CD:** minimalne `permissions` per job, przypięte SHA akcji GitHub oraz ścisła weryfikacja klucza hosta SSH (`StrictHostKeyChecking=yes`).

---

## Przejście na stronę dynamiczną w przyszłości

Gdy w przyszłości zechcesz dodać backend (np. formularz z API, CMS, bazę danych):
1. Zaktualizuj Node do `>= 22.23` i podnieś `astro` do najnowszej wersji `7.x` (`npm audit` = 0 podatności).
2. Zainstaluj `@astrojs/node` i zmień `output: 'server'` w `astro.config.mjs`.
3. W drugim etapie `Dockerfile` zamiast `caddy:2-alpine` użyj `node:22-alpine` uruchamiającego `node ./dist/server/entry.mjs` (jako nieuprzywilejowany użytkownik) na porcie `4321`.
4. W `deploy/Caddyfile` zmień `reverse_proxy web:8080` na `reverse_proxy web:4321`.
