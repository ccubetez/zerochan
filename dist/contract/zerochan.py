"""ZEROCHAN v1. Append-only Michelson message board, intended for Tezos X Previewnet."""
import smartpy as sp


@sp.module
def main():
    new_thread: type = sp.record(
        board=sp.string, title=sp.bytes, body=sp.bytes, image=sp.bytes
    ).layout(("board", ("title", ("body", "image"))))
    new_reply: type = sp.record(
        thread_id=sp.nat, quote=sp.nat, body=sp.bytes, image=sp.bytes, sage=sp.bool
    ).layout(("thread_id", ("quote", ("body", ("image", "sage")))))
    post: type = sp.record(
        thread_id=sp.nat, quote=sp.nat, author=sp.address, created=sp.timestamp,
        title=sp.bytes, body=sp.bytes, image=sp.bytes, sage=sp.bool
    ).layout(("thread_id", ("quote", ("author", ("created", ("title", ("body", ("image", "sage"))))))))
    thread: type = sp.record(
        board=sp.string, bump=sp.timestamp, reply_count=sp.nat, last_reply=sp.nat
    ).layout(("board", ("bump", ("reply_count", "last_reply"))))
    storage: type = sp.record(
        next_id=sp.nat,
        counts=sp.map[sp.string, sp.nat],
        roots=sp.big_map[sp.pair[sp.string, sp.nat], sp.nat],
        threads=sp.big_map[sp.nat, thread],
        replies=sp.big_map[sp.pair[sp.nat, sp.nat], sp.nat],
        posts=sp.big_map[sp.nat, post]
    ).layout(("next_id", ("counts", ("roots", ("threads", ("replies", "posts"))))))

    class Zerochan(sp.Contract):
        def __init__(self):
            self.data.next_id = 1
            self.data.counts = {}
            self.data.roots = sp.big_map()
            self.data.threads = sp.big_map()
            self.data.replies = sp.big_map()
            self.data.posts = sp.big_map()
            sp.cast(self.data, storage)

        @sp.private
        def validate(self, p):
            sp.cast(p, sp.record(body=sp.bytes, image=sp.bytes))
            assert sp.amount == sp.mutez(0), "NONZERO_AMOUNT"
            assert sp.len(p.body) <= 2048, "BODY_TOO_LONG"
            assert sp.len(p.image) <= 20000, "IMAGE_TOO_LARGE"
            assert sp.len(p.body) > 0 or sp.len(p.image) > 0, "EMPTY_POST"
            if sp.len(p.image) > 0:
                # Check the container signature only. Clients must decode images defensively.
                assert sp.len(p.image) >= 20, "INVALID_WEBP"
                assert sp.slice(0, 4, p.image) == sp.Some(sp.bytes("0x52494646")), "INVALID_WEBP"
                assert sp.slice(8, 4, p.image) == sp.Some(sp.bytes("0x57454250")), "INVALID_WEBP"

        @sp.entrypoint
        def create_thread(self, p):
            sp.cast(p, new_thread)
            self.validate(sp.record(body=p.body, image=p.image))
            assert p.board in {"a", "art", "pixel", "gen", "photo", "tez", "dev", "b"}, "INVALID_BOARD"
            assert 0 < sp.len(p.title) and sp.len(p.title) <= 180, "INVALID_TITLE"
            pid = self.data.next_id
            self.data.next_id += 1
            self.data.posts[pid] = sp.record(
                thread_id=pid, quote=0, author=sp.sender, created=sp.now,
                title=p.title, body=p.body, image=p.image, sage=False
            )
            self.data.threads[pid] = sp.record(
                board=p.board, bump=sp.now, reply_count=0, last_reply=0
            )
            # 1-based root indexes support bounded reads via RPC, without scanning posts.
            for key in [p.board, "all"]:
                index = self.data.counts.get(key, default=0) + 1
                self.data.counts[key] = index
                self.data.roots[(key, index)] = pid

        @sp.entrypoint
        def reply(self, p):
            sp.cast(p, new_reply)
            self.validate(sp.record(body=p.body, image=p.image))
            root = self.data.threads.get(p.thread_id, error="UNKNOWN_THREAD")
            if p.quote != 0:
                quoted = self.data.posts.get(p.quote, error="UNKNOWN_QUOTE")
                assert quoted.thread_id == p.thread_id, "WRONG_THREAD"
            pid = self.data.next_id
            self.data.next_id += 1
            self.data.posts[pid] = sp.record(
                thread_id=p.thread_id, quote=p.quote, author=sp.sender,
                created=sp.now, title=sp.bytes("0x"), body=p.body,
                image=p.image, sage=p.sage
            )
            root.reply_count += 1
            root.last_reply = pid
            if not p.sage:
                root.bump = sp.now
            self.data.threads[p.thread_id] = root
            self.data.replies[(p.thread_id, root.reply_count)] = pid


if __name__ == "__main__":
    @sp.add_test()
    def compile_board():
        scenario = sp.test_scenario("Zerochan")
        scenario += main.Zerochan()
