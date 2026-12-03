# Arabic Basics content

600 original vocabulary/phrase entries: 100 each in Food and drink, Animals,
Places and travel, Everyday words, Greetings and conversation, and Everyday phrases.
The pipe-delimited source includes Arabic, a reading guide and English meaning.
Masculine/feminine forms are labelled. This is beginner Standard Arabic; dialects
and grammatical endings vary. Independent Arabic teacher review remains desirable.

`build_arabic_audio.py` generates fixed synthetic pronunciation with Google Arabic
TTS. It caches each phrase locally and builds six MP3 audio sprites, one per category.
`arabic-audio-manifest.json` maps exact Arabic text to file/start/end. Segment timing
is measured from decoded PCM and validated against the final MP3 duration.
A half-second gap prevents a timeupdate callback from spilling into the next phrase.

The standalone app loads a repository-relative audio asset on explicit playback,
not speech synthesis or an account-scoped service. It does not send search text,
children's voices, or account information. Normal and slow modes use the same audio;
slow mode preserves pitch. Navigation, stopping and page exit cancel playback.
`audio-base.txt` uses the included local assets. The Mu publisher replaces this with
an explicit public asset URL; copy the audio packs and manifest together.

