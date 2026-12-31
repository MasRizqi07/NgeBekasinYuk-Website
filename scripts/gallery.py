"""Run only against the local QA server after seeding its disposable database."""
import os
import re
from pathlib import Path
from uuid import uuid4

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "docs" / "screenshots"
BASE = "http://localhost:3327"
SEED = (ROOT / "apps/web/prisma/seed.ts").read_text(encoding="utf-8")
ROUTES = {
    "guest": [
        ("beranda", "/"), ("pencarian", "/search?category=laptop"),
        ("produk", "/product/sony-a7-iii-body-only-sc-4xxx"),
        ("panduan", "/help/escrow"), ("masuk", "/login"), ("daftar", "/register")
    ],
    "buyer": [
        ("profil", "/profile"), ("verifikasi", "/profile/verification"),
        ("notifikasi", "/notifications"), ("keranjang", "/cart"),
        ("checkout", "/checkout?listingId=prod-sony-a7iii"),
        ("pesanan", "/orders"), ("inspeksi", "/orders/ord-inspecting-1"),
        ("sengketa", "/disputes/DSP-2026-88421"), ("obrolan", "/chat"),
        ("negosiasi", "/chat/{chat}"), ("pembayaran", "/payment/{order}/pending")
    ],
    "seller": [("jual", "/sell"), ("iklan", "/my-listings"), ("dompet", "/wallet")],
    "admin": [("dasbor", "/admin/dashboard"), ("mediasi", "/admin/disputes")],
}


def prepare(context, role):
    api = context.request
    if role == "guest":
        return {}
    key = "Admin" if role == "admin" else "Buyer"
    password = re.search(r'hashed' + key + r'Pw = await bcrypt.hash\("([^"]+)"', SEED)[1]
    login = api.post("/api/auth/login", data={"email": f"{role}@ngebekasinyuk.id", "password": password})
    assert login.ok, (role, login.status)
    if role != "buyer":
        return {}
    chat = api.post("/api/conversations", data={"listingId": "prod-sony-a7iii"})
    assert chat.ok, chat.status
    order = api.post("/api/orders", headers={"Idempotency-Key": str(uuid4())}, data={
        "listingId": "prod-thinkpad-x1", "shippingAddress": "Alamat contoh pengujian",
        "courier": "J&T Express Regular", "paymentMethod": "BCA_VA"
    })
    assert order.ok, order.status
    context.add_init_script("""localStorage.setItem('ngebekasinyuk-cart-storage',
        JSON.stringify({state:{items:[{listingId:'prod-sony-a7iii'}]},version:0}))""")
    return {"chat": chat.json()["id"], "order": order.json()["id"]}


def capture(browser, role, routes):
    context = browser.new_context(base_url=BASE, locale="id-ID", reduced_motion="reduce")
    keys = prepare(context, role)
    page = context.new_page()
    page.on("pageerror", lambda exc: print("PAGE ERROR", str(exc)[:160]))
    page.on("console", lambda msg: print("CONSOLE", msg.text[:100]) if msg.type == "error" else None)
    for name, route in routes:
        path = route.format(**keys)
        page.set_viewport_size({"width": 1440, "height": 960})
        response = page.goto(path, wait_until="networkidle", timeout=60000)
        assert response.ok and page.url.startswith(BASE + path), (name, response.status, page.url)
        assert page.locator("main").count() == 1, name
        page.evaluate("document.fonts.ready")
        for width in [1440, 1024, 768, 375, 320]:
            page.set_viewport_size({"width": width, "height": 844 if width < 600 else 960})
            page.evaluate("window.scrollTo(0, 0)")
            page.evaluate("new Promise(resolve => requestAnimationFrame(()=>requestAnimationFrame(resolve)))")
            overflow = page.evaluate("document.documentElement.scrollWidth - innerWidth")
            if overflow:
                print("OVERFLOW", name, width, overflow)
            if width in [1440, 375]:
                suffix = "-ponsel" if width == 375 else ""
                page.screenshot(path=OUT / f"{name}{suffix}.jpg", quality=85, animations="disabled")
        print(role, name, page.locator("main").inner_text()[:60].replace("\n", " "), flush=True)
        if name == "beranda":
            page.get_by_role("button", name="Gunakan tema gelap").click()
            page.locator("html.dark").wait_for()
            page.screenshot(path=OUT / "tema-gelap.jpg", quality=85, animations="disabled")
            page.get_by_role("button", name="Gunakan tema terang").click()
            page.locator("html.light").wait_for()
    context.close()


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME_BIN"))
        for role in ["admin", "guest", "seller", "buyer"]:
            capture(browser, role, ROUTES[role])
        browser.close()
