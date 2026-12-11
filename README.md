# Antigravity Conversation Exporter

- Simple script to let you export conversation from the Antigravity app

## Getting started

- Clone the repository:
  - `git clone https://github.com/xxxmoney/antigravity-conversation-exporter`
- Get node.js (https://nodejs.org/en/download/)
- Install dependencies:
  - `npm install`

## Usage

- Run the script:
  - `npm run start`
- Conversation data are now in `/data` folder
  - Each file has conversation name and it in the name
  - Content is JSON format with conversation array

## Notes on conversation format

- Antigravity stores conversations in .db SQLite files
  - on Windows: `C:\Users\%username%\.gemini\antigravity\conversations`

- Data format
  - Main format of storing data is [Protobuf](https://developers.google.com/protocol-buffers)
    - Shoutout to [Encoding Documentation](https://protobuf.dev/programming-guides/encoding/) and [This Article](https://victoriametrics.com/blog/go-protobuf/)
      - So I could understand the hell it is lol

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
          - Also useful links to understand more:
            - [Protobuf Encoding](https://protobuf.dev/programming-guides/encoding/)
            - [How Protobuf Works](https://victoriametrics.com/blog/go-protobuf/)
