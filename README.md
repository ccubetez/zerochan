![ZEROCHAN — An on-chain imageboard on Tezos X Previewnet](docs/zerochan.png)

# ZEROCHAN

[Open ZEROCHAN](https://zerochan.vercel.app/) · [Example thread](https://zerochan.vercel.app/#/t/1) · [Local demo](https://zerochan.vercel.app/?demo=1#/b) · [Smart contract](dist/contract/README.md)

ZEROCHAN stores threads, replies and compressed images directly in a Tezos X Previewnet smart contract. The browser converts image uploads to WebP and fits them into 20,000 bytes. Click **On-chain** next to any live post to inspect its publication, or open **Post data** inside a thread to see the stored fields.

**Test network.** Posts and wallet addresses are public. The contract has no edit or delete entrypoint. A Previewnet reset may erase the data.

## Run locally

From the repository root, serve the static frontend with Python 3.

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open [the live reader](http://127.0.0.1:8080/) or [the demo with local posts](http://127.0.0.1:8080/?demo=1#/b). The live reader connects to the Michelson interface of Tezos X Previewnet. It requires no build step, backend or private keys.

## How it works

Reading is public. Connect the Temple browser extension to sign a post. The site prompts for the custom test network, checks the chain ID and compares the complete deployed code before each operation. Each call transfers zero tez and incurs testnet fees.

The feed uses a TzKT metadata index, lazy post reads and a direct RPC fallback. Confirmation uses the operation hash and TzKT receipt. If indexing is delayed, check the operation before retrying. The separate `?demo=1` mode uses browser storage and sample data. Bookmarks and hidden threads are local in either mode.

## Post links

**On-chain** opens the publication transaction on TzKT in a new tab. Until the transaction is matched, the link opens the exact post on the Previewnet node. **Post data** in a thread opens the post's big-map record as JSON with named fields. Text and WebP content are stored as hexadecimal bytes. Local demo posts have no blockchain links.

Each successful contract call creates exactly one post. The client fetches the relevant pages of applied transactions in the background. It matches the post ID using the resulting storage counter, then checks the contract, posts map and author before linking to the operation, counter and optional internal nonce.

## Boards

The home board is `/b` (Random). The other boards are `/art`, `/photo`, `/code` and `/Tezos`. The two latter names map to the existing Michelson keys `dev` and `tez`. Other on-chain boards are excluded from the interface. The old contract still retains its original data and accepts its original keys.

The app preserves hash links to existing threads and redirects old board links. For a new Vercel import, select the Other preset, leave the build command empty and set the output directory to `dist`. Keep `vercel.json` in the project root to enable direct board URLs. Other static hosts support hash routes by default.

## Testing a post

Open the board, choose **Tezos X PREVIEWNET** and run **Check network**. For a test wallet use the Michelson RPC `https://michelson.previewnet.tezosx.nomadic-labs.com` and chain ID `NetXY2oPPzkxUW1`. Request test XTZ for the same public address in the Michelson section of the [Previewnet faucet](https://faucet.previewnet.tezosx.nomadic-labs.com/). Select **Connect Temple** to approve the network and account. A post requires a separate signature.

The previous Shadownet deployment remains independent. Version 0.4 scopes the wallet session and pending operation to the chain and contract. To avoid submitting twice, verify any previous operation in its original explorer.

## Checks

With Node.js 22 or later, run the offline suite from the repository root.

```sh
node --test scripts/test-*.cjs
```

- `node scripts/test-boards.cjs` checks the board names, contract parameters and demo storage.
- `node scripts/test-post-links.cjs` checks transaction matching and the fallback when the indexer is unavailable.
- `node scripts/test-temple.cjs` uses simulated wallet messages and receipts without network access.
- `node scripts/read-previewnet.cjs` checks the deployed code, image thread, quote and board filters with real read-only requests.
- `node scripts/read-previewnet.cjs --rpc-only` repeats the read test without TzKT.
- For local SmartPy tests see the [contract README](dist/contract/README.md).

Use Node 22 or later. To reproduce the vendored JavaScript files, run `npm ci && sh build.sh` separately inside `scripts/temple/` and `scripts/zkeys/`. Copy each resulting minified script and its license to `dist/vendor/`. The Temple bundle uses the message client of @temple-wallet/dapp 12.0.0 with a small local adapter for operation errors. The key encoder is checked against Taquito.
