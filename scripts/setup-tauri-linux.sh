#!/usr/bin/env bash
        # setup-tauri-linux.sh - Instalacija sistemskih zavisnosti za Tauri v2
        # na Linux-u bez sudo pristupa (apt-get download + dpkg -x u ~/.local/opt/)
        #
        # Upotreba:  ./scripts/setup-tauri-linux.sh
        #
        # Podržane distribucije: Ubuntu 24.04 (Noble), Debian 12+
        # (za druge, prilagodite SUITE ispod)

        set -euo pipefail

        LOCAL_OPT="${HOME}/.local/opt"
        LOCAL_BIN="${HOME}/.local/bin"
        SUITE="noble"

        # ── Alati ──
        TOOL_PACKAGES=(
          binutils gcc-13 g++-13 cpp-13 gcc-13-base libcc1-0 pkg-config
        )

        # ── Developer paketi (headeri + symlinkovi) ──
        DEV_PACKAGES=(
          libcairo2-dev libpango1.0-dev libharfbuzz-dev libgdk-pixbuf-2.0-dev
          libatk1.0-dev libsoup-3.0-dev libjavascriptcoregtk-4.1-dev libwebkit2gtk-4.1-dev
          libgdk-pixbuf2.0-dev libpixman-1-dev libfontconfig1-dev libfreetype-dev
          libxft-dev libxrender-dev libxcb-shm0-dev libxcb-render0-dev
          libxext-dev libx11-dev libxau-dev libxdmcp-dev libdbus-1-dev
          libffi-dev libpcre2-dev libselinux1-dev libmount-dev libgmp-dev
          liblzma-dev libexpat1-dev libpng-dev libjpeg-turbo8-dev uuid-dev
        )

        # ── Runtime paketi (.so) ──
        RUNTIME_PACKAGES=(
          libcairo2 libcairo-gobject2 libpango-1.0-0 libpangocairo-1.0-0 libharfbuzz0b
          libgdk-pixbuf-2.0-0 libgdk-pixbuf2.0-0 libatk1.0-0t64
          libsoup-3.0-0 libjavascriptcoregtk-4.1-0 libwebkit2gtk-4.1-0
          libpixman-1-0 libxcb-shm0 libxcb-render0 libxext6 libx11-6 libxau6
          libxdmcp6 libzstd1 libsystemd0 libselinux1 libmount1 libgmp10
          liblzma5 libdbus-1-3 libexpat1 libpng16-16t64 libjpeg-turbo8
          libxft2 libxrender1 zlib1g libpcre2-8-0 libffi8 shared-mime-info
          libglib2.0-0t64 libfontconfig1 libfreetype6 libuuid1 libxcb1
          libbrotli1 libgraphite2-3
        )

        echo "=== Instalacija Tauri v2 zavisnosti u ${LOCAL_OPT} ==="
        echo ""

        mkdir -p "${LOCAL_OPT}" "${LOCAL_BIN}"
        mkdir -p "${LOCAL_OPT}/usr/lib/x86_64-linux-gnu/pkgconfig"
        mkdir -p "${LOCAL_OPT}/usr/include"
        mkdir -p "${LOCAL_OPT}/usr/share/pkgconfig"

        preuzmi() {
            local pkg="$1"
            shopt -s nullglob
            if ls "${LOCAL_OPT}/usr/lib/x86_64-linux-gnu/pkgconfig/${pkg}"*.pc &>/dev/null; then
                return 0
            fi
            cd "${LOCAL_OPT}"
            apt-get download "${pkg}" 2>/dev/null && return 0
            apt-get download "${pkg}t64" 2>/dev/null && return 0
            echo "  [WARN] Ne mogu da preuzmem: ${pkg}"
            return 1
        }

        echo "Korak 1: Preuzimanje paketa..."
        for pkg in "${TOOL_PACKAGES[@]}" "${DEV_PACKAGES[@]}" "${RUNTIME_PACKAGES[@]}"; do
            preuzmi "${pkg}" 2>&1 | tail -1
        done

        echo ""
        echo "Korak 2: Ekstrakcija..."
        cd "${LOCAL_OPT}"
        for deb in *.deb; do
            [ -f "${deb}" ] || continue
            echo "  ${deb}..."
            dpkg -x "${deb}" "${LOCAL_OPT}/" 2>/dev/null || true
            rm -f "${deb}"
        done

        echo ""
        echo "Korak 3: Kreiranje 'as' wrapper-a (rešava libbfd problem)..."
        if [ -f "${LOCAL_OPT}/usr/bin/as" ]; then
            cat > "${LOCAL_BIN}/as" << 'ASWRAP'
#!/bin/bash
export LD_LIBRARY_PATH="${HOME}/.local/opt/usr/lib/x86_64-linux-gnu:${HOME}/.local/opt/usr/lib:${LD_LIBRARY_PATH}"
exec "${HOME}/.local/opt/usr/bin/as" "$@"
ASWRAP
            chmod +x "${LOCAL_BIN}/as"
            echo "  -> ${LOCAL_BIN}/as"
        else
            SYS_AS=$(command -v as 2>/dev/null || echo "/usr/bin/as")
            if [ -f "$SYS_AS" ]; then
                cat > "${LOCAL_BIN}/as" << 'ASWRAP'
#!/bin/bash
export LD_LIBRARY_PATH="${HOME}/.local/opt/usr/lib/x86_64-linux-gnu:${HOME}/.local/opt/usr/lib:${LD_LIBRARY_PATH}"
exec "${SYS_AS}" "$@"
ASWRAP
                chmod +x "${LOCAL_BIN}/as"
                echo "  -> ${LOCAL_BIN}/as (sistemski as wrapper)"
            fi
        fi

        echo ""
        echo "Korak 4: Uklanjanje .a statičkih biblioteka..."
        find "${LOCAL_OPT}/usr" -name "*.a" -type f -delete 2>/dev/null || true
        echo "  .a fajlovi uklonjeni"

        echo ""
        echo "Korak 5: Konfiguracija Cargo okruženja..."
        CARGO_CONF="${HOME}/.cargo/config.toml"
        mkdir -p "${HOME}/.cargo"
        cat > "${CARGO_CONF}" << CARGOEOF
[target.x86_64-unknown-linux-gnu]
linker = "gcc"
rustflags = ["-C", "link-args=-Wl,-rpath,${LOCAL_OPT}/usr/lib/x86_64-linux-gnu"]

[env]
PKG_CONFIG_PATH = "${LOCAL_OPT}/usr/lib/x86_64-linux-gnu/pkgconfig:${LOCAL_OPT}/usr/share/pkgconfig"
CPATH = "${LOCAL_OPT}/usr/include:${LOCAL_OPT}/usr/include/glib-2.0:${LOCAL_OPT}/usr/lib/x86_64-linux-gnu/glib-2.0/include"
LIBRARY_PATH = "${LOCAL_OPT}/usr/lib:${LOCAL_OPT}/usr/lib/x86_64-linux-gnu"
CARGOEOF
        echo "  -> ${CARGO_CONF}"

        echo ""
        echo "Korak 6: Dodavanje env varijabli u ~/.bashrc..."
        BASHRC_GUARD="# Tauri v2 lokalno okruzenje"
        BASHRC_BLOCK="${BASHRC_GUARD}
export PATH=\"\${HOME}/.local/bin:\${HOME}/.local/opt/usr/bin:\${PATH}\"
export PKG_CONFIG_PATH=\"\${HOME}/.local/opt/usr/lib/x86_64-linux-gnu/pkgconfig:\${HOME}/.local/opt/usr/share/pkgconfig\"
export CPATH=\"\${HOME}/.local/opt/usr/include:\${HOME}/.local/opt/usr/include/glib-2.0:\${HOME}/.local/opt/usr/lib/x86_64-linux-gnu/glib-2.0/include\"
export LIBRARY_PATH=\"\${HOME}/.local/opt/usr/lib:\${HOME}/.local/opt/usr/lib/x86_64-linux-gnu\"
export LD_LIBRARY_PATH=\"\${HOME}/.local/opt/usr/lib:\${HOME}/.local/opt/usr/lib/x86_64-linux-gnu\"
"

        if ! grep -qF "${BASHRC_GUARD}" "${HOME}/.bashrc" 2>/dev/null; then
            echo "${BASHRC_BLOCK}" >> "${HOME}/.bashrc"
            echo "  ~/.bashrc ažuriran (pokrenite: source ~/.bashrc)"
        else
            echo "  ~/.bashrc već sadrži Tauri env (preskačem)"
        fi

        echo ""
        echo "=== Završeno ==="
        echo ""
        echo "Sledeći koraci:"
        echo "  1. source ~/.bashrc"
        echo "  2. rustup install stable   (ako Rust nije instaliran)"
        echo "  3. cd <projekat> && npm install"
        echo "  4. npm run tauri dev       (pokretanje)"
        echo ""
        echo "Napomena: prilagođeno za Ubuntu 24.04. Za druge verzije,"
        echo "izmenite SUITE promenljivu na vrhu skripte."
