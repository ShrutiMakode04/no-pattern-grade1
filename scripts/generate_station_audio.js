import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

dotenv.config({ path: '../.env' }); // or relative to cwd

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const apiKey = process.env.ELEVENLABS_API_KEY;
const voiceId = 'Xb7hH8MSUJpSbSDYk0k2'; // Alice
const audioDir = path.join(__dirname, '../public/assets/audio');

if (!fs.existsSync(audioDir)) {
    fs.mkdirSync(audioDir, { recursive: true });
}

const getElevenLabsSettings = () => {
    return { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true };
};

const phrases = [
    { id: 'station0', text: "Welcome to Lily Pad Bridge. Build a bridge of Lily Pads. Each pad grows by a pattern!" },
    { id: 'station1', text: "Welcome to Shape Patterns. Build a pyramid! Watch how the total number of blocks creates a pattern." },
    { id: 'station2', text: "Welcome to Rocket Launch. Count backward to launch the rocket!" },
    { id: 'station3', text: "Welcome to Kangaroo Hops. The kangaroo jumps plus 3 every time!" },
    { id: 'station4', text: "Welcome to Flower Garden. Plant seeds! Each new flower has plus 2 petals." },
    { id: 'station5', text: "Welcome to Train Builder. Build the train by adding cars plus 10 at a time!" },
    { id: 'station6', text: "Welcome to Star Constellations. Connect the stars counting by plus 2!" },
    { id: 'station7', text: "Welcome to Gumball Machine. The gumballs follow a repeating pattern 1, 2, 3!" }
];

async function generate() {
    for (let i = 0; i < phrases.length; i++) {
        const { id, text } = phrases[i];
        const filename = `${id}.mp3`;
        const filepath = path.join(audioDir, filename);

        if (fs.existsSync(filepath)) {
            console.log(`Skipping (already exists): ${filename}`);
            continue;
        }

        console.log(`Generating: ${filename}`);

        try {
            const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'xi-api-key': apiKey
                },
                body: JSON.stringify({
                    text,
                    model_id: 'eleven_multilingual_v2',
                    voice_settings: getElevenLabsSettings()
                })
            });

            if (!res.ok) {
                console.error(`Failed to generate ${filename}: ${res.statusText}`);
                const textErr = await res.text();
                console.error(textErr);
                continue;
            }

            const buffer = await res.arrayBuffer();
            fs.writeFileSync(filepath, Buffer.from(buffer));
            console.log(`Saved: ${filename}`);
        } catch (err) {
            console.error(`Error with ${filename}:`, err.message);
        }

        await new Promise(r => setTimeout(r, 500));
    }
    console.log('Done generating station audio!');
}

generate();
