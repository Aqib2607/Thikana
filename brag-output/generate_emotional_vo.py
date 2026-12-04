import asyncio
import edge_tts
import os
import subprocess

# Expressive, punchy, conversational Bangla scripts
VOICES_SCRIPT = {
    "vo-1": "খুলনায় বাসা খুঁজতে গিয়ে আর কত হয়রানি? আর কতবার দালালের চক্করে পড়ে টাকা নষ্ট করবেন!",
    "vo-2": "অতিরিক্ত ভিজিট ফি, ভুয়ো ছবি, আর ভুল লোকেশনে হয়রানি, বাসা খোঁজার এই ভোগান্তি এবার পুরোপুরি বন্ধ!",
    "vo-3": "অবশেষে খুলনাবাসীর জন্য দুর্দান্ত সুসংবাদ! চলে এসেছে ঠিকানা! কুয়েট গেট, সোনাডাঙ্গা বা গল্লামারী, মেস ও ফ্ল্যাট খুঁজুন চোখের পলকেই!",
    "vo-4": "আমাদের টিম প্রতিটি বাসা নিজে গিয়ে পুঙ্খানুপুঙ্খভাবে যাচাই করে। আলাদা বিদ্যুৎ মিটার, পানি, গ্যাস ও ওয়াইফাই, সব তথ্যের শতভাগ নিশ্চয়তা!",
    "vo-5": "কোনো দালাল নেই! এক টাকাও অতিরিক্ত ফি নেই! সরাসরি বাড়ির মালিকের সাথেই ডিল ফাইনাল করুন নিশ্চিন্তে।",
    "vo-6": "খুলনায় বাসা খোঁজার দিন এবার সত্যি সত্যিই বদলাচ্ছে! ঠিকানা আসছে খুব শীঘ্রই। আজই চোখ রাখুন আমাদের ফেসবুক পেইজে!"
}

# bn-BD-NabanitaNeural provides authentic Bangladeshi pronunciation
# Slightly elevated rate (+7%) gives punchy marketing momentum
VOICE_NAME = "bn-BD-NabanitaNeural"
RATE = "+7%"
VOLUME = "+0%"

output_dir = r"D:\Thikana\brag-output\composition\assets"
os.makedirs(output_dir, exist_ok=True)

ffmpeg_path = r"C:\ffmpeg\ffmpeg-9.0.2-essentials_build\bin\ffmpeg.exe"
ffprobe_path = r"C:\ffmpeg\ffmpeg-9.0.2-essentials_build\bin\ffprobe.exe"

async def generate_track(key, text):
    mp3_temp = os.path.join(output_dir, f"{key}_temp.mp3")
    wav_target = os.path.join(output_dir, f"{key}.wav")
    
    print(f"Generating {key}: {text}")
    for attempt in range(4):
        try:
            communicate = edge_tts.Communicate(text, VOICE_NAME, rate=RATE, volume=VOLUME)
            await communicate.save(mp3_temp)
            break
        except Exception as e:
            print(f"  Attempt {attempt+1} retry: {e}")
            await asyncio.sleep(1.2)
            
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
    print(f"-> {key}.wav duration: {round(dur, 2)}s")
    return round(dur, 2)

async def main():
    durations = {}
    for key, text in VOICES_SCRIPT.items():
        durations[key] = await generate_track(key, text)
        await asyncio.sleep(0.5)
        
    print("\n--- NEW EXPRESSIVE BANGLA VO DURATIONS ---")
    for k, v in durations.items():
        print(f"'{k}': {v}s,")

if __name__ == "__main__":
    asyncio.run(main())
