# Leonardo da Vinci, *El tratado de la pintura* / *A Treatise on Painting*

The manuscript of an edition for the web: 366 pieces and 11 figures that move. Spanish (es-MX) and English.

## Where the words come from

- *El tratado de la pintura*, translated by Diego Antonio Rejón de Silva, Imprenta Real, Madrid, 1784 (Spanish). Transcription no. 57505 of Project Gutenberg.
- *A Treatise on Painting*, translated by John Francis Rigaud, J. Taylor, London, 1802 (English). Transcription no. 46915 of Project Gutenberg.

The page [`nodes/tp-900.md`](nodes/tp-900.md) tells the reader what is here and what is not, how the text was made, and what was
printed wrong and stays.

## What is in the folders

| Path | What it is |
|---|---|
| `work.yaml` | The title, the languages, the authors and translators, the order of the contents |
| `nodes/` | One file for each piece |
| `translations/` | The same pieces in the other language |
| `figures/` | Each figure with its page, its code and its still drawings. Made by `workshop/build.sh` |
| `references.json` | The books and scans that are cited, in CSL-JSON |
| `workshop/` | The source of the figures, and the kit that makes them |

`workshop/build.sh` makes the figures again. `node workshop/figkit/every.mjs . 30` then draws each one in many of its states and
says whether anything is missing.

The edition is made by MADFAM's publishing platform, which reads this folder as it is, at one exact commit.

## Rights

The named authors and translators died in or before 1925, and the printed books came out before 1931: the words are in the public domain
in Mexico and in the United States. The figures, their code, the captions and the notes of this edition are MADFAM's. No licence has
been chosen for them yet, so all rights in them are reserved. The body in the figure `two-walls` is a solid of the `solid-hyperobjects` commons, under the licence of that commons.
