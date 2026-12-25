"""Run with python test_zerochan.py after installing the pinned SmartPy package."""
import base64

import smartpy as sp

from zerochan import main


def binary(data):
    return sp.bytes("0x" + data.hex())


EMPTY = binary(b"")
TITLE = binary("Image thread 🎨".encode())
BODY = binary("Привет, мир!".encode())
WEBP = binary(base64.b64decode("UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA"))


@sp.add_test()
def test_happy_paths():
    s = sp.test_scenario("ZerochanTests")
    a = sp.test_account("a")
    b = sp.test_account("b")
    c = main.Zerochan()
    s += c
    s.verify(c.data.next_id == 1)

    c.create_thread(board="art", title=TITLE, body=BODY, image=EMPTY,
                    _sender=a, _now=sp.timestamp(100))
    s.verify(c.data.posts[1].thread_id == 1)
    s.verify(c.data.posts[1].body == BODY)
    s.verify(c.data.posts[1].title == TITLE)
    s.verify(c.data.posts[1].image == EMPTY)
    s.verify(c.data.posts[1].author == a.address)
    s.verify(c.data.posts[1].created == sp.timestamp(100))
    s.verify(c.data.posts[1].quote == 0)
    s.verify(c.data.threads[1].board == "art")
    s.verify(c.data.threads[1].reply_count == 0)
    s.verify(c.data.threads[1].last_reply == 0)
    s.verify(c.data.threads[1].bump == sp.timestamp(100))
    s.verify(c.data.roots[("art", 1)] == 1)
    s.verify(c.data.roots[("all", 1)] == 1)

    c.reply(thread_id=1, quote=1, body=EMPTY, image=WEBP, sage=False,
            _sender=b, _now=sp.timestamp(101))
    s.verify(c.data.posts[2].author == b.address)
    s.verify(c.data.posts[2].created == sp.timestamp(101))
    s.verify(c.data.posts[2].title == EMPTY)
    s.verify(c.data.posts[2].image == WEBP)
    s.verify(c.data.posts[2].thread_id == 1)
    s.verify(c.data.posts[2].quote == 1)
    s.verify(c.data.threads[1].reply_count == 1)
    s.verify(c.data.threads[1].last_reply == 2)
    s.verify(c.data.threads[1].bump == sp.timestamp(101))
    s.verify(c.data.replies[(1, 1)] == 2)

    c.create_thread(board="tez", title=TITLE, body=EMPTY, image=WEBP,
                    _sender=b, _now=sp.timestamp(102))
    c.reply(thread_id=1, quote=2, body=BODY, image=EMPTY, sage=True,
            _sender=a, _now=sp.timestamp(103))
    s.verify(c.data.posts[4].sage)
    s.verify(c.data.posts[4].quote == 2)
    s.verify(c.data.threads[1].reply_count == 2)
    s.verify(c.data.threads[1].last_reply == 4)
    s.verify(c.data.threads[1].bump == sp.timestamp(101))
    s.verify(c.data.replies[(1, 2)] == 4)
    s.verify(c.data.threads[3].reply_count == 0)

    c.reply(thread_id=3, quote=0, body=BODY, image=WEBP, sage=False,
            _sender=a, _now=sp.timestamp(104))
    s.verify(c.data.replies[(3, 1)] == 5)
    s.verify(c.data.posts[5].thread_id == 3)
    s.verify(c.data.threads[3].bump == sp.timestamp(104))
    s.verify(c.data.roots[("all", 2)] == 3)
    s.verify(c.data.roots[("tez", 1)] == 3)
    s.verify(c.data.counts["all"] == 2)
    s.verify(c.data.counts["tez"] == 1)
    s.verify(c.data.counts["art"] == 1)
    s.verify(c.data.next_id == 6)

    # Interleaved creation, all allowed boards, bounded counters and 1-based indexes.
    for i, board in enumerate(["a", "art", "pixel", "gen", "photo", "tez", "dev", "b"]):
        c.create_thread(board=board, title=TITLE, body=BODY, image=EMPTY,
                        _sender=a, _now=sp.timestamp(105+i))
        n = 2 if board in ("art", "tez") else 1
        s.verify(c.data.counts[board] == n)
        s.verify(c.data.roots[(board, n)] == 6+i)
        s.verify(c.data.roots[("all", i+3)] == 6+i)
    s.verify(c.data.counts["all"] == 10)
    s.verify(c.data.next_id == 14)
    s.verify(c.data.posts[1].title == TITLE)
    s.verify(c.balance == sp.mutez(0))


@sp.add_test()
def test_failures():
    s = sp.test_scenario("ZerochanFailures")
    a = sp.test_account("test")
    c = main.Zerochan()
    s += c
    op = dict(board="art", title=TITLE, body=BODY, image=EMPTY)
    reply = dict(thread_id=1, quote=0, body=BODY, image=EMPTY, sage=False)

    def rejected(call, args, expected, amount=0):
        call(**args, _sender=a, _amount=sp.mutez(amount),
             _valid=False, _exception=expected)

    rejected(c.reply, reply, "UNKNOWN_THREAD")
    rejected(c.create_thread, op, "NONZERO_AMOUNT", amount=1)
    for board in ["", "all", "ART", "admin"]:
        rejected(c.create_thread, dict(op, board=board), "INVALID_BOARD")
    rejected(c.create_thread, dict(op, title=EMPTY), "INVALID_TITLE")
    rejected(c.create_thread, dict(op, title=binary(b"x"*181)), "INVALID_TITLE")
    s.verify(c.data.next_id == 1)
    c.create_thread(**op, _sender=a)
    c.create_thread(**op, _sender=a)
    c.reply(**reply, _sender=a)

    rejected(c.reply, reply, "NONZERO_AMOUNT", amount=1)
    rejected(c.reply, dict(reply, thread_id=0), "UNKNOWN_THREAD")
    rejected(c.reply, dict(reply, thread_id=3), "UNKNOWN_THREAD")
    rejected(c.reply, dict(reply, thread_id=42), "UNKNOWN_THREAD")
    rejected(c.reply, dict(reply, quote=999), "UNKNOWN_QUOTE")
    rejected(c.reply, dict(reply, quote=2), "WRONG_THREAD")
    rejected(c.reply, dict(reply, thread_id=2, quote=3), "WRONG_THREAD")
    for call, args in [(c.create_thread, op), (c.reply, reply)]:
        rejected(call, dict(args, body=EMPTY), "EMPTY_POST")
        rejected(call, dict(args, body=binary(b"a"*2049)), "BODY_TOO_LONG")
        rejected(call, dict(args, image=binary(b"x"*20001)), "IMAGE_TOO_LARGE")
        rejected(call, dict(args, image=binary(b"RIFF....WEBP")), "INVALID_WEBP")
        rejected(call, dict(args, image=binary(b"JPEG"*10)), "INVALID_WEBP")
        rejected(call, dict(args, image=binary(b"RIFF"+b"x"*30)), "INVALID_WEBP")

    s.verify(c.data.next_id == 4)
    s.verify(c.data.counts["all"] == 2)
    s.verify(c.data.threads[1].reply_count == 1)
    s.verify(c.data.threads[2].reply_count == 0)
    s.verify(c.balance == sp.mutez(0))

    # Acceptance at caps. Container-only test fixture for deterministic byte count.
    max_image = binary(b"RIFF....WEBP"+b"0"*19988)
    c.create_thread(board="pixel", title=binary(b"x"*180), body=binary(b"y"*2048),
                    image=max_image, _sender=a)
    c.reply(thread_id=4, quote=4, body=binary(b"y"*2048), image=max_image,
            sage=False, _sender=a)
    s.verify(c.data.next_id == 6)
    s.verify(c.data.posts[4].image == max_image)
    s.verify(c.data.threads[4].reply_count == 1)
