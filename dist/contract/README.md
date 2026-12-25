# ZEROCHAN contract

The intended test network is Tezos X Previewnet, Michelson interface, chain ID `NetXY2oPPzkxUW1`. This is a prototype. Published content and sender addresses are public. There is no edit or delete entrypoint, no administrator and no payment or transfer feature. Both entrypoints reject incoming tez. The sender still pays the network fee and the storage burn in test tez.

## Build and test

Use Python 3.12 and the pinned SmartPy compiler. The following commands run locally without a wallet, chain writes or secrets.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python zerochan.py
.venv/bin/python test_zerochan.py
```

The compiler places the contract and storage under `Zerochan/step_001_cont_0_contract.json` and `Zerochan/step_001_cont_0_storage.json`. These files supply the `code` and `storage` components of the Michelson origination script. The initial counter is 1 and every map is empty.

The two SmartPy scenarios check all boards, interleaved writes, thread membership, positive and negative size limits, incoming funds, reply ordering, bump behavior and persistence after rejected calls. They include 18 accepted writes, 27 expected failures and 77 state checks.

## Entrypoints

Parameters are right-comb pairs in this order.

* `create_thread(board: string, title: bytes, body: bytes, image: bytes)`
* `reply(thread_id: nat, quote: nat, body: bytes, image: bytes, sage: bool)`

Use `a`, `art`, `pixel`, `gen`, `photo`, `tez`, `dev` or `b` as the board. The key `all` is reserved for the global index. Encode titles and bodies in UTF-8 before submitting them. The title must be 1–180 bytes, the body at most 2,048 bytes. Supply a body or an image, or both. An empty byte string means no image. A nonempty image must be 20–20,000 bytes and have RIFF and WEBP at offsets 0 and 8. The contract checks these markers and byte lengths only. Clients should handle malformed text and images safely.

A zero quote means no citation. Every other quote must be a post from the same thread. A sage reply increments the reply count and updates the latest reply ID without moving the thread's bump time.

## Storage

Read the storage to discover big-map IDs. Use one-based indexes for both roots and replies. The data fields below follow their Michelson order.

| Field | Type or key | Value |
| --- | --- | --- |
| `next_id` | nat | Next post ID across all threads and replies |
| `counts` | map string | Number of roots per board, also for `all`. Missing keys mean zero. |
| `roots` | big_map (string, nat) | Board and creation index to thread ID |
| `threads` | big_map nat | Thread ID to board, bump timestamp, reply count, last reply ID (initially 0) |
| `replies` | big_map (nat, nat) | Thread ID and reply index to post ID |
| `posts` | big_map nat | Post ID to thread ID, quote ID, sender, timestamp, title, body, image, sage |

The root post has the same ID as the thread. A reply always has an empty title. The root index is ordered by creation, while the separate bump timestamp supports activity sorting. Bounded reads of the newest roots alone cannot guarantee a global order by last activity.

## Active deployment on Tezos X Previewnet

The Michelson contract [KT1LqERxM4FYY6pMigFXGKtYj8q2cGDTCgRZ](https://previewnet.tezosx.tzkt.io/KT1LqERxM4FYY6pMigFXGKtYj8q2cGDTCgRZ) was originated in block 2359997. The code is the same as in v0.3. The starting threads were posted again on Previewnet under a new test account. Their authorship addresses, timestamps and operation hashes are specific to this network.

- [Origination](https://previewnet.tezosx.tzkt.io/ooyqx9U6c5QKQcaMSMUnBnacWEtY1Q595BgfpgW4RMDNJffuYm1)
- [Image thread](https://previewnet.tezosx.tzkt.io/onuyizS8RnLahVLX4uvpQp9Zq2crQV4MvUTy2xpj5GVrg7u4Ea4)
- [Reply with quote and sage](https://previewnet.tezosx.tzkt.io/onfGS9NCjaCzNpFU34sEVA4m2poiJZ2DskbNghP49iEYqhVL3Sr)
- [Michelson RPC](https://michelson.previewnet.tezosx.nomadic-labs.com/chains/main/chain_id)
- [TzKT API](https://api.previewnet.tezosx.tzkt.io/v1/contracts/KT1LqERxM4FYY6pMigFXGKtYj8q2cGDTCgRZ/storage)
- [Request test XTZ for a tz address](https://faucet.previewnet.tezosx.nomadic-labs.com/)

ZEROCHAN checks the chain ID and compares the full Michelson instructions and annotations with contract.json before requesting a transaction. The contract stores content in public big maps. Testnet data can disappear during a network reset.

## Previous deployment

The [v0.3 contract on Etherlink Shadownet](https://shadownet.etherlink.tzkt.io/KT1HdkxJeKiQmnSsHUJKUSaxDEa4f87SEsgf) retains its own history. ZEROCHAN v0.4 reads and submits posts on Previewnet only.
