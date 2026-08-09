import * as googleTTS from 'google-tts-api';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const audioDir = path.join(__dirname, '../public/assets/audio');

if (!fs.existsSync(audioDir)) {
    fs.mkdirSync(audioDir, { recursive: true });
}

const phrases = [
    { id: 'station0', text: "Welcome to Lily Pad Bridge. Build a bridge of Lily Pads. Each pad grows by a pattern!" },
    { id: 'station1', text: "Welcome to Shape Patterns. Build a pyramid! Watch how the total number of blocks creates a pattern." },
    { id: 'station2', text: "Welcome to Rocket Launch. Count backward to launch the rocket!" },
    { id: 'station3', text: "Welcome to Kangaroo Hops. The kangaroo jumps plus 3 every time!" },
    { id: 'station4', text: "Welcome to Flower Garden. Plant seeds! Each new flower has plus 2 petals." },
    { id: 'station5', text: "Welcome to Train Builder. Build the train by adding cars plus 10 at a time!" },
    { id: 'station6', text: "Welcome to Star Constellations. Connect the stars counting by plus 2!" },
    { id: 'station7', text: "Welcome to Gumball Machine. The gumballs follow a repeating pattern 1, 2, 3!" },
    { id: 'feedback_correct', text: "Very good!" },
    { id: 'feedback_wrong', text: "Wrong." }
];

async function generate() {
    for (let i = 0; i < phrases.length; i++) {
        const { id, text } = phrases[i];
        const filename = `${id}.mp3`;
        const filepath = path.join(audioDir, filename);

        console.log(`Generating: ${filename}`);

        try {
            // get audio URL
            const url = googleTTS.getAudioUrl(text, {
                lang: 'en-US',
                slow: false,
                host: 'https://translate.google.com',
            });
            
            const res = await fetch(url);
            const buffer = await res.arrayBuffer();
            fs.writeFileSync(filepath, Buffer.from(buffer));
            console.log(`Saved: ${filename}`);
        } catch (err) {
            console.error(`Error with ${filename}:`, err.message);
        }

        await new Promise(r => setTimeout(r, 500));
    }
    console.log('Done generating Google TTS station audio!');
}

generate();
