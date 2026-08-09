import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const outDir = path.join(process.cwd(), 'public', 'audio');
if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
}

const ELEVENLABS_API_KEY = process.env.VITE_ELEVENLABS_API_KEY || process.env.ELEVENLABS_API_KEY;
// Alice Voice ID
const ALICE_VOICE_ID = "Xb7hH8MSUJpSbSDYk0k2";

const lines = {
  "welcome": "Number Patterns: Crack the Code! Ready to find the secret rule? Join Detective Leo on a journey to discover the hidden rules behind sequences of numbers and predict what comes next!",
  "wonder": "The Missing Number Mystery. Look at these numbered stepping stones: 2, 4, 6, 8... What number is hidden under the question mark?",
  "wonder_revealed": "It's 10! The secret rule is to add 2 every time. We cracked the code!",
  "story1": "Detective Leo needed to cross the Magic River, but the bridge was broken! He had to use the floating lily pads.",
  "story2": "The first lily pad had a '5' painted on it. The next one had a '10'.",
  "story3": "I see a pattern! said Leo. The numbers are growing by 5 every time. The rule is plus 5!",
  "story4": "Following the plus 5 rule, he safely hopped to 15, then 20, and reached the other side. Patterns help us predict what comes next!",
  "simulate": "Build your own pattern! Choose a starting number, then set the rule to generate the sequence.",
  "reflect": "Detective Leo wants to know: Which puzzle was your favorite today and why?",
  "correct": "Excellent! Great job!",
  "wrong": "Oops, let's keep trying!",
  "q1": "Fill in the missing block in the pattern! 2, 4, blank, 8, 10.",
  "q2": "Which block comes next in the sequence? 10, 20, 30, 40, blank.",
  "q3": "Find the Intruder! Which block breaks the rule? 5, 10, 15, 21, 25.",
  "q4": "Fill in the missing block in the pattern! 3, 6, 9, blank, 15.",
  "q5": "Which block comes next in the sequence? 50, 40, 30, 20, blank.",
  "q6": "Find the Intruder! Which block breaks the rule? 100, 90, 80, 75, 60.",
  "q7": "Fill in the missing block in the pattern! 12, 14, blank, 18, 20.",
  "q8": "Which block comes next in the sequence? 11, 22, 33, 44, blank.",
  "q9": "Find the Intruder! Which block breaks the rule? 2, 4, 8, 10, 16.",
  "q10": "Fill in the missing block in the pattern! 5, 8, 11, blank, 17.",
  "q11": "Which block comes next in the sequence? 20, 18, 16, 14, blank.",
  "q12": "Find the Intruder! Which block breaks the rule? 1, 3, 5, 8, 9."
};

async function generateAudio() {
    if (!ELEVENLABS_API_KEY) {
        console.error("No ELEVENLABS_API_KEY found in .env. Please add it to use ElevenLabs generation.");
        return;
    }

    let outOfCredits = false;

    for (const [key, text] of Object.entries(lines)) {
        if (outOfCredits) {
            console.log(`Skipping ${key} due to previous API error (likely out of credits). Existing file kept safe.`);
            continue;
        }

        const filepath = path.join(outDir, `${key}.mp3`);
        console.log(`Generating audio for ${key}...`);

        try {
            const response = await axios({
                method: 'post',
                url: `https://api.elevenlabs.io/v1/text-to-speech/${ALICE_VOICE_ID}`,
                headers: {
                    'xi-api-key': ELEVENLABS_API_KEY,
                    'Content-Type': 'application/json'
                },
                data: {
                    text: text,
                    model_id: 'eleven_multilingual_v2',
                    voice_settings: {
                        stability: 0.5,
                        similarity_boost: 0.75
                    }
                },
                responseType: 'arraybuffer'
            });

            fs.writeFileSync(filepath, response.data);
            console.log(`Successfully generated and saved ${key}.mp3`);
        } catch (error) {
            const status = error.response ? error.response.status : null;
            if (status === 401 || status === 429 || status === 402) {
                console.error(`API Error ${status}: Either invalid key, out of credits, or rate limited. Halting generation to keep existing files safe.`);
                outOfCredits = true;
            } else {
                console.error(`Failed to generate ${key}:`, error.message);
            }
        }
    }
    console.log('Done checking/generating all mp3s!');
}

generateAudio();
