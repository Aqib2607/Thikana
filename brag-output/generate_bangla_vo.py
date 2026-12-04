import asyncio
import edge_tts
import os
import subprocess
import time

VOICES = {
    "vo-1": "খুলনায় বাসা খুঁজতে গিয়ে আর কতবার দালালের চক্করে পড়বেন?",
    "vo-2": "অতিরিক্ত ব্রোকার ফি, ভুয়া ছবি আর মনগড়া লোকেশন, বাসা খোঁজার এই ভোগান্তি এবার পুরোপুরি বন্ধ!",
    "vo-3": "চলে এসেছে ঠিকানা! খুলনার প্রথম ভেরিফায়েড রেন্টাল প্ল্যাটফর্ম। কুয়েট গেট, গল্লামারী কিংবা সোনাডাঙ্গা, মেস, ব্যাচেলর বা ফ্যামিলি ফ্ল্যাট খুঁজুন সবচেয়ে সহজে!",
    "vo-4": "আমাদের টিম প্রতিটি বাসা নিজে গিয়ে যাচাই করে। পানি, গ্যাস, বিদ্যুৎ মিটার ও ওয়াইফাই, সব তথ্যের শতভাগ নিশ্চয়তা!",
    "vo-5": "কোনো দালাল নেই, কোনো কমিশন নেই! সরাসরি বাড়ির মালিকের সাথে কথা বলুন আর নিশ্চিন্তে চুক্তি করুন।",
    "vo-6": "খুলনার বাসা খোঁজার দিন বদলাচ্ছে! ঠিকানা আসছে শীঘ্রই। প্রি-লঞ্চ আপডেটের জন্য চোখ রাখুন আমাদের সোশ্যাল পেইজে।"
}

VOICE_NAME = "bn-BD-NabanitaNeural"
RATE = "+5%"
VOLUME = "+0%"

output_dir = r"D:\Thikana\brag-output\composition\assets"
os.makedirs(output_dir, exist_ok=True)

ffmpeg_path = r"C:\ffmpeg\ffmpeg-9.0.2-essentials_build\bin\ffmpeg.exe"
ffprobe_path = r"C:\ffmpeg\ffmpeg-9.0.2-essentials_build\bin\ffprobe.exe"

async def generate_single(key, text):
    mp3_temp = os.path.join(output_dir, f"{key}_temp.mp3")
    wav_target = os.path.join(output_dir, f"{key}.wav")
    
    print(f"Generating {key}: {text}")
    for attempt in range(3):
        try:
            communicate = edge_tts.Communicate(text, VOICE_NAME, rate=RATE, volume=VOLUME)
            await communicate.save(mp3_temp)
            break
        except Exception as e:
            print(f"  Attempt {attempt+1} failed: {e}. Retrying in 1s...")
            await asyncio.sleep(1)
            
    # Convert to 48kHz 16-bit stereo WAV for Hyperframes
    subprocess.run([
        ffmpeg_path, "-y", "-i", mp3_temp,
        "-ar", "48000", "-ac", "2",
        wav_target
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    
    if os.path.exists(mp3_temp):
        os.remove(mp3_temp)
        
    res = subprocess.run([
        ffprobe_path, "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", wav_target
    ], capture_output=True, text=True, check=True)
    dur = float(res.stdout.strip())
    print(f"Generated {key}.wav -> {round(dur, 2)}s")
    return round(dur, 2)

async def main():
    durations = {}
    for key, text in VOICES.items():
        durations[key] = await generate_single(key, text)
        await asyncio.sleep(0.5)
        
    print("\n--- FINAL BANGLA FEMALE VO DURATIONS ---")
    for k, d in durations.items():
        print(f"'{k}': {d}s,")

if __name__ == "__main__":
    asyncio.run(main())
