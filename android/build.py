#!/usr/bin/env python3
"""Impacchetta una dist/ già compilata. Nessun download, upload o firma di rilascio implicita."""
import argparse
import hashlib
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
from zipfile import ZipFile, ZIP_DEFLATED

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
WORK = ROOT / "_lavoro"
OUT = WORK / "android"
DIST = ROOT / "dist"
SDK = Path(os.environ.get("ANDROID_HOME", WORK / "sdk"))
JDK = Path(os.environ.get("JAVA_HOME", "/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home"))
TOOLS = SDK / "build-tools/36.0.0"
PLATFORM = SDK / "platforms/android-36/android.jar"
BUNDLETOOL = WORK / "android-tools/bundletool-all-1.18.3.jar"
BUNDLE_SHA = "a099cfa1543f55593bc2ed16a70a7c67fe54b1747bb7301f37fdfd6d91028e29"


def run(*args):
    subprocess.run([str(x) for x in args], check=True)


def require(check, message):
    if not check:
        raise SystemExit(message)


def prepare(tmp):
    assets = tmp / "assets"
    game = assets / "game"
    shutil.copytree(DIST, game, ignore=shutil.ignore_patterns(
        "sw.js", "prova.html", "prova-*.js", ".*", "*.map"))
    html = game / "index.html"
    source = html.read_text(encoding="utf-8")
    require("</head>" in source, "Manca </head> nel documento di partenza.")
    html.write_text(source.replace("</head>", '<script src="/share.js"></script></head>', 1), encoding="utf-8")
    shutil.copyfile(HERE / "share.js", game / "share.js")

    res = tmp / "res"
    shutil.copytree(HERE / "res", res)
    icon = DIST / "gatto-512.png"
    if not icon.is_file():
        icon = DIST / "icona-512.png"
    print("Icona", icon.name, flush=True)
    (res / "mipmap-nodpi").mkdir()
    shutil.copyfile(icon, res / "mipmap-nodpi/gatto.png")
    run(TOOLS / "aapt2", "compile", "--dir", res, "-o", tmp / "res.zip")
    classes = tmp / "classes"
    classes.mkdir()
    run(JDK / "bin/javac", "--release", "8", "-encoding", "UTF-8", "-classpath", PLATFORM,
        "-d", classes, *sorted((HERE / "src").rglob("*.java")))
    run(TOOLS / "d8", "--release", "--lib", PLATFORM, "--min-api", "26", "--output", tmp,
        *sorted(classes.rglob("*.class")))


def link(tmp, name, *options):
    run(TOOLS / "aapt2", "link", "-o", tmp / name, "-I", PLATFORM, "--manifest",
        HERE / "AndroidManifest.xml", "-A", tmp / "assets", *options, tmp / "res.zip")
    return tmp / name


def test_key():
    store = OUT / "test.p12"
    if not store.exists():
        run(JDK / "bin/keytool", "-genkeypair", "-keystore", store, "-storetype", "PKCS12",
            "-storepass", "android", "-alias", "prova", "-keyalg", "RSA", "-keysize", "2048",
            "-dname", "CN=Matemagica Prova", "-validity", "10000", "-noprompt")
    store.chmod(0o600)
    return store


def release_key():
    for key in ["MM_STORE", "MM_ALIAS", "MM_STORE_PASS", "MM_KEY_PASS"]:
        require(os.getenv(key), "Manca " + key + " per la firma di rilascio.")
    store = Path(os.environ["MM_STORE"]).expanduser().resolve()
    require(store.is_file() and ROOT not in store.parents, "Chiave di rilascio richiesta fuori dal progetto.")
    return store, os.environ["MM_ALIAS"]


def publish_local(tmp, name, prefix):
    path = tmp / name
    with ZipFile(path) as archive:
        require(archive.testzip() is None, "Archivio non valido.")
        files = [x for x in (tmp / "assets/game").rglob("*") if x.is_file()]
        for file in files:
            target = prefix + file.relative_to(tmp).as_posix()
            require(archive.read(target) == file.read_bytes(), "Risorsa alterata " + target)
    os.replace(path, OUT / name)
    print(f"{OUT / name} · {len(files)} risorse verificate", flush=True)


def apk(tmp, release):
    # La demo può restare installata anche dopo il passaggio a Play.
    options = [] if release else ["--rename-manifest-package", "it.matemagica.gioco.prova"]
    package = link(tmp, "unsigned.apk", *options)
    with ZipFile(package, "a", ZIP_DEFLATED) as archive:
        archive.write(tmp / "classes.dex", "classes.dex")
    aligned = tmp / "aligned.apk"
    run(TOOLS / "zipalign", "-f", "4", package, aligned)
    if release:
        store, alias = release_key()
        passwords = ["--ks-pass", "env:MM_STORE_PASS", "--key-pass", "env:MM_KEY_PASS"]
        name = "Matemagica-release.apk"
    else:
        store, alias = test_key(), "prova"
        passwords = ["--ks-pass", "pass:android"]
        name = "Matemagica-prova.apk"
    run(TOOLS / "apksigner", "sign", "--ks", store, "--ks-key-alias", alias, *passwords,
        "--v4-signing-enabled", "false", "--out", tmp / name, aligned)
    run(TOOLS / "apksigner", "verify", "--verbose", tmp / name)
    run(TOOLS / "zipalign", "-c", "4", tmp / name)
    publish_local(tmp, name, "")


def aab(tmp, release):
    require(BUNDLETOOL.is_file(), f"Manca {BUNDLETOOL}. Vedi android/README.md.")
    require(hashlib.sha256(BUNDLETOOL.read_bytes()).hexdigest() == BUNDLE_SHA, "SHA-256 di bundletool inatteso.")
    proto = link(tmp, "proto.apk", "--proto-format")
    module = tmp / "base.zip"
    with ZipFile(proto) as data, ZipFile(module, "w", ZIP_DEFLATED) as base:
        for entry in data.namelist():
            path = "manifest/" + entry if entry == "AndroidManifest.xml" else entry
            base.writestr(path, data.read(entry))
        base.write(tmp / "classes.dex", "dex/classes.dex")
    name = "Matemagica-unsigned.aab"
    tool = [JDK / "bin/java", "-jar", BUNDLETOOL]
    run(*tool, "build-bundle", f"--modules={module}", f"--output={tmp / name}")
    if release:
        store, alias = release_key()
        signed = "Matemagica-release.aab"
        run(JDK / "bin/jarsigner", "-keystore", store, "-storepass:env", "MM_STORE_PASS",
            "-keypass:env", "MM_KEY_PASS", "-signedjar", tmp / signed, tmp / name, alias)
        run(JDK / "bin/jarsigner", "-verify", tmp / signed)
        name = signed
    subprocess.run([*tool, "validate", f"--bundle={tmp / name}"], check=True, stdout=subprocess.DEVNULL)
    print("Bundle verificato da bundletool 1.18.3", flush=True)
    publish_local(tmp, name, "base/")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("format", nargs="?", choices=["apk", "aab", "both"], default="apk")
    parser.add_argument("--release", action="store_true", help="Usa una chiave esterna esplicita per la firma.")
    args = parser.parse_args()
    require((DIST / "index.html").is_file(), "Prima crea dist/ con npm run build.")
    require(PLATFORM.is_file() and TOOLS.is_dir(), "Configura ANDROID_HOME con SDK 36 e Build Tools 36.0.0.")
    require((JDK / "bin/javac").is_file(), "Configura JAVA_HOME con il JDK 17.")
    os.environ["JAVA_HOME"] = str(JDK)
    if args.release:
        release_key()
    OUT.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=OUT) as folder:
        temp = Path(folder)
        prepare(temp)
        if args.format in ["apk", "both"]:
            apk(temp, args.release)
        if args.format in ["aab", "both"]:
            aab(temp, args.release)
