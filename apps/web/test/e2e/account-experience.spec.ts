import { test, expect } from "@playwright/test";
import { prisma } from "@/server/db/prisma";

test("inbox belongs to the signed-in account and verification practice cannot grant privileges", async ({
  page,
}) => {
  const api = page.request;
  expect((await api.get("/api/notifications")).status()).toBe(401);
  const login = await api.post("/api/auth/login", {
    data: {
      email: "buyer@ngebekasinyuk.id",
      password: "Password123!",
    },
  });
  expect(login.ok()).toBe(true);
  const before = (await (await api.get("/api/auth/session")).json()).user;
  const other = await prisma.notification.create({
    data: {
      userId: "usr-seller-dimas",
      title: "Uji isolasi",
      message: "Khusus penjual",
      type: "ORDER",
    },
  });
  try {
    expect((await api.patch("/api/notifications", { data: {} })).status()).toBe(
      400,
    );
    await api.patch("/api/notifications", { data: { id: other.id } });
    await page.goto("/notifications");
    await expect(page.getByText("Khusus penjual")).toHaveCount(0);
    await page.getByRole("button", { name: "Belum dibaca" }).click();
    await page
      .getByRole("button", { name: "Tandai dibaca", exact: true })
      .first()
      .click();
    await page.getByRole("button", { name: "Tandai semua dibaca" }).click();
    await expect(
      page.getByRole("button", { name: "Tandai semua dibaca" }),
    ).toBeDisabled();
    await page.reload();
    await expect(page.getByText(/· 0 belum dibaca/)).toBeVisible();
    expect(
      (await prisma.notification.findUniqueOrThrow({ where: { id: other.id } }))
        .isRead,
    ).toBe(false);
    await page.goto("/profile/verification");
    for (const name of [
      "Lihat pemeriksaan wajah",
      "Tinjau data contoh",
      "Selesaikan simulasi",
      "Ulangi simulasi",
    ]) {
      await page.getByRole("button", { name }).click();
    }
    expect((await (await api.get("/api/auth/session")).json()).user).toEqual(
      before,
    );
  } finally {
    await prisma.notification.delete({ where: { id: other.id } });
  }
});

test("keyboard, theme persistence and help disclosures", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 375, height: 844 });
  await page.goto("/", { waitUntil: "networkidle" });
  const toggle = page.getByRole("button", { name: "Gunakan tema gelap" });
  await expect(toggle).toBeEnabled();
  await toggle.press("Enter");
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.getByRole("link", { name: "Cara kerja rekber" }).first().click();
  await expect(page).toHaveURL(/help\/escrow/);
  const disclosures = page.locator("summary");
  await expect(disclosures).toHaveCount(4);
  for (const summary of await disclosures.all()) {
    await summary.press("Enter");
    await expect(summary.locator("..")).toHaveAttribute("open", "");
    await summary.press("Space");
    await expect(summary.locator("..")).not.toHaveAttribute("open", "");
  }
  await page.getByRole("button", { name: "Gunakan tema terang" }).click();
  await expect(page.locator("html")).toHaveClass(/light/);
  expect(errors).toEqual([]);
});
