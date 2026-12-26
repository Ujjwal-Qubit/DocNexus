import os
import shutil
import subprocess
import tempfile

# Everything we accept. PDF passes through untouched; the rest are converted.
SUPPORTED_EXTENSIONS = {
    ".pdf",
    ".docx",
    ".doc",
    ".pptx",
    ".ppt",
    ".txt",
    ".md",
}

CONVERTIBLE_EXTENSIONS = SUPPORTED_EXTENSIONS - {".pdf"}

# Override in the environment if soffice isn't on PATH (e.g. a container path).
SOFFICE_BIN = os.getenv("SOFFICE_BIN", "soffice")


def extension_of(filename: str) -> str:
    return os.path.splitext(filename)[1].lower()


def is_supported(filename: str) -> bool:
    return extension_of(filename) in SUPPORTED_EXTENSIONS


def convert_to_pdf(source_bytes: bytes, filename: str) -> bytes:
    """
    Return PDF bytes for an uploaded file.

    - A PDF is returned unchanged.
    - .docx/.doc/.pptx/.ppt/.txt/.md are rendered to PDF with LibreOffice,
      which gives real page/slide breaks (so pdfplumber still gets true page
      numbers downstream).

    Raises ValueError for an unsupported type, RuntimeError if conversion fails.
    """
    ext = extension_of(filename)

    if ext == ".pdf":
        return source_bytes

    if ext not in CONVERTIBLE_EXTENSIONS:
        raise ValueError(f"Unsupported file type: {ext or 'unknown'}")

    # LibreOffice needs a real file on disk and writes the PDF into an outdir.
    work_dir = tempfile.mkdtemp(prefix="docnexus_convert_")
    try:
        input_path = os.path.join(work_dir, f"input{ext}")
        with open(input_path, "wb") as handle:
            handle.write(source_bytes)

        # Each call gets its own LibreOffice profile dir. Without this,
        # concurrent uploads collide on LibreOffice's single-instance lock
        # and the second one silently fails — the classic soffice-in-a-server
        # gotcha.
        profile_dir = os.path.join(work_dir, "profile")

        result = subprocess.run(
            [
                SOFFICE_BIN,
                "--headless",
                "--norestore",
                f"-env:UserInstallation=file://{profile_dir}",
                "--convert-to",
                "pdf",
                "--outdir",
                work_dir,
                input_path,
            ],
            capture_output=True,
            timeout=120,
        )

        output_path = os.path.join(work_dir, "input.pdf")

        if result.returncode != 0 or not os.path.exists(output_path):
            message = result.stderr.decode(errors="ignore").strip()
            raise RuntimeError(message or "LibreOffice conversion failed")

        with open(output_path, "rb") as handle:
            return handle.read()

    finally:
        shutil.rmtree(work_dir, ignore_errors=True)
