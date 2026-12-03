# Antigravity Conversation Exporter

- Simple script to let you export conversation from the Antigravity app

## Getting started

- Clone the repository:
  - `git clone https://github.com/xxxmoney/antigravity-conversation-exporter`
- Get node.js (https://nodejs.org/en/download/)
- Install dependencies:
  - `npm install`
- Run the script:
  - `npm run start`

## Usage

- TODO

## Notes on conversation format

- Antigravity stores conversations on .db SQLite files
  - on Windows: `C:\Users\%username%\.gemini\antigravity\conversations`
- Important tables
  - `steps`
    - Basically each conversation message - either from user or assistant along with tool calls
    - Interesting are columns
      - `step_type` - type of step used - integer
        - `5`: ? probably some code calls
        - `7`: ? maybe some tool calls
        - `8`: ? also some tool calls
        - `9`: ? also some tool calls
        - `14`: User message
        - `15`: LLM message
        - `17`: ? also some tool calls - maybe some retry
        - `21`: ? also some tool calls - maybe some retry
        - `23`: ? maybe reacting to some error - I see reasoning after error
        - `31`: ? maybe some fetching - I see some git repo urls
      - `metadata`
        - `Protobuf` format
        - Metadata like session id, etc
      - `step_payload`
        - `Protobuf` format
        - Should contain the actual content
        - Can be decoded and inspected from HEX: [Decoder](https://protobuf-decoder.netlify.app)
