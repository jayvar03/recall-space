import yt_dlp
from pydub import AudioSegment
import os

DOWNLOAD_DIR = 'downloads'
os.makedirs(DOWNLOAD_DIR, exist_ok=True)


def download_youtube_audio(url: str, download_dir: str = DOWNLOAD_DIR) -> str:
    os.makedirs(download_dir, exist_ok=True)
    output_path = os.path.join(download_dir, "%(title)s.%(ext)s")

    base_opts = {
        "format": "bestaudio/best",
        "outtmpl": output_path,
        "postprocessors": [
            {
                "key": "FFmpegExtractAudio",
                "preferredcodec": "wav",
                "preferredquality": "192",
            }
        ],
        "quiet": True,
        "restrictfilenames": True,
        "noplaylist": True,
        "socket_timeout": 10,
        "retries": 3,
        "fragment_retries": 3,
        "js_runtimes": {"node": {}},
        "remote_components": ["ejs:github"],
        "http_headers": {
            "User-Agent": (
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                "AppleWebKit/537.36 (KHTML, like Gecko) "
                "Chrome/121.0.0.0 Safari/537.36"
            ),
        },
    }

    opts_attempts = [
        {**base_opts, "extractor_args": {"youtube": {"player_client": ["android", "web"]}}},
        {**base_opts, "extractor_args": {"youtube": {"player_client": ["tv", "web"]}}},
        base_opts,
    ]

    last_exception = None
    for ydl_opts in opts_attempts:
        try:
            with yt_dlp.YoutubeDL(ydl_opts) as ydl:
                info = ydl.extract_info(url, download=True)
                if info.get("requested_downloads"):
                    filename = info["requested_downloads"][0]["filepath"]
                else:
                    filename = os.path.splitext(ydl.prepare_filename(info))[0] + ".wav"
                return filename
        except Exception as e:
            last_exception = e

    if last_exception:
        raise last_exception
    raise RuntimeError("Failed to download YouTube audio.")


def convert_to_wav(input_path: str) -> str:
    """Convert any audio/video file to WAV format using pydub."""
    output_path = os.path.splitext(input_path)[0] + "_converted.wav"
    audio = AudioSegment.from_file(input_path)
    audio = audio.set_channels(1).set_frame_rate(16000)  # 16khz
    audio.export(output_path, format="wav")
    return output_path


def chunk_audio(wav_path: str, chunk_minutes: int = 10) -> list:
    audio = AudioSegment.from_wav(wav_path)
    chunk_ms = chunk_minutes * 60 * 1000

    chunks = []

    for i, start in enumerate(range(0, len(audio), chunk_ms)):
        chunk = audio[start: start + chunk_ms]
        base = os.path.splitext(wav_path)[0]
        chunk_path = f"{base}_chunk_{i}.wav"
        chunk.export(chunk_path, format="wav")

        chunks.append(chunk_path)

    return chunks


def process_input(source: str, download_dir: str = DOWNLOAD_DIR, progress_callback=None) -> list:
    if source.startswith("http://") or source.startswith("https://"):
        if progress_callback:
            progress_callback("Detected YouTube URL. Downloading audio...")
        wav_path = download_youtube_audio(source, download_dir=download_dir)

        audio = AudioSegment.from_file(wav_path)
        audio = audio.set_channels(1).set_frame_rate(16000)
        audio.export(wav_path, format="wav")
    else:
        if progress_callback:
            progress_callback("Detected local file. Converting to WAV...")
        wav_path = convert_to_wav(source)

    if progress_callback:
        progress_callback("Chunking audio...")
    chunks = chunk_audio(wav_path)
    if progress_callback:
        progress_callback(f"Audio ready - {len(chunks)} chunk(s) created.")
    return chunks


if __name__ == "__main__":
    url = input("Enter YouTube URL: ")

    chunks = process_input(url)

    print("\nCreated chunks:")

    for chunk in chunks:
        print(chunk)
