const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  path = require("node:path");
const url = "file://" + path.join(__dirname, "index.html");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  try {
    for (const width of [350, 1280]) {
      let stored = null,
        failStoredRead = false;
      const page = await browser.newPage({ viewport: { width, height: 850 } }),
        errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.exposeFunction("testStoreGet", () => stored);
      await page.exposeFunction("testStoreSet", (value) => {
        stored = value;
      });
      await page.exposeFunction("testStoreShouldFailGet", () => failStoredRead);
      await page.exposeFunction("testStoreSetFailGet", (value) => {
        failStoredRead = Boolean(value);
      });
      await page.addInitScript(() => {
        window.calls = [];
        window.failSearch = false;
        window.failRead = false;
        window.failStore = false;
        window.failGet = false;
        window.slowStore = false;
        window.delayRead = false;
        window.mu = {
          store: {
            get: async (key) => {
              if (failGet || (await window.testStoreShouldFailGet()))
                throw Error("storage unavailable");
              return window.testStoreGet(key);
            },
            set: async (key, value) => {
              if (slowStore)
                await new Promise((resolve) => setTimeout(resolve, 40));
              if (failStore) throw Error("storage unavailable");
              await window.testStoreSet(value);
            },
          },
          service: async (name, method, args) => {
            calls.push({ name, method, args });
            if (method === "Search") {
              if (failSearch) throw Error("Knowledge service unavailable");
              return {
                results: [
                  {
                    kind: "quran",
                    title: "Al-Baqarah 2:45",
                    content: "And seek help through patience and prayer.",
                    source: "Quran",
                    url: "https://aslam.org/quran/2/45",
                  },
                  {
                    kind: "quran",
                    title: "Al-Baqarah 2:153",
                    content: "Seek comfort in patience and prayer.",
                    source: "Quran",
                    url: "https://aslam.org/quran/2/153",
                  },
                  {
                    kind: "hadith",
                    title: "Ignored",
                    content: "Not Quran",
                    url: "https://aslam.org/hadith/1",
                  },
                ],
              };
            }
            if (failRead) throw Error("Passage source unavailable");
            if (delayRead)
              await new Promise((resolve) => setTimeout(resolve, 60));
            const verse = args.path.endsWith("/153") ? 153 : 45;
            return {
              kind: "quran",
              source: "Quran",
              url: "https://aslam.org" + args.path,
              resource: {
                Arabic:
                  verse === 45
                    ? "وَٱسۡتَعِينُواْ بِٱلصَّبۡرِ وَٱلصَّلَوٰةِ"
                    : "إِنَّ ٱللَّهَ مَعَ ٱلصَّٰبِرِينَ",
                Text:
                  verse === 45
                    ? "And seek help through patience and prayer."
                    : "Allah is truly with those who are patient.",
                Commentary:
                  verse === 45
                    ? "Ask for help with patience and prayer."
                    : "Remember Allah is with the patient.",
                Chapter: 2,
                ChapterName: "Al-Baqarah",
                Verse: verse,
              },
            };
          },
        };
      });
      await page.goto(url);
      await page.getByLabel("Search the Quran").fill("patience");
      await page.getByRole("button", { name: "Search sources" }).click();
      await page
        .locator("#results button")
        .filter({ hasText: "Al-Baqarah 2:45" })
        .waitFor();
      await page.evaluate(() => {
        window.failRead = true;
      });
      await page.getByRole("button", { name: "Al-Baqarah 2:45" }).click();
      await page.getByText("Passage source unavailable").waitFor();
      assert(await page.locator("#reader").isHidden());
      await page.evaluate(() => {
        window.failRead = false;
      });
      await page.getByRole("button", { name: "Al-Baqarah 2:45" }).click();
      await page.getByText("وَٱسۡتَعِينُواْ بِٱلصَّبۡرِ وَٱلصَّلَوٰةِ").waitFor();
      assert.equal(
        await page.locator("#translation").textContent(),
        "And seek help through patience and prayer.",
      );
      assert.equal(
        await page.locator("#commentary").textContent(),
        "Ask for help with patience and prayer.",
      );
      assert.deepEqual(
        (
          await page.evaluate(() =>
            calls.map((x) => [
              x.name,
              x.method,
              x.args.collection || x.args.path,
            ]),
          )
        ).slice(-2),
        [
          ["islam", "Read", "/quran/2/45"],
          ["islam", "Read", "/quran/2/45"],
        ],
      );
      await page.getByRole("button", { name: "Save passage" }).click();
      await page
        .getByLabel("Your private note")
        .fill("Return to this before a difficult task.");
      await page.getByRole("button", { name: "Save note" }).click();
      await page.getByText("Private note saved.").waitFor();
      await page
        .getByRole("button", { name: "Al-Baqarah 2:45" })
        .first()
        .click();
      assert.equal(
        await page.getByLabel("Your private note").inputValue(),
        "Return to this before a difficult task.",
      );
      await page.reload();
      await page.waitForFunction(() => !document.querySelector("main")?.inert);
      await page.getByLabel("Search saved passages").fill("difficult");
      await page.getByRole("button", { name: "Al-Baqarah 2:45" }).click();
      assert.equal(
        await page.getByLabel("Your private note").inputValue(),
        "Return to this before a difficult task.",
      );
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        "Quran Study overflowed at " + width,
      );
      await page.evaluate(() => {
        window.failStore = true;
      });
      await page.getByLabel("Your private note").fill("Do not persist this");
      await page.getByRole("button", { name: "Save note" }).click();
      await page
        .getByText(
          "Could not save this change. Your previous study list is unchanged.",
        )
        .waitFor();
      await page.evaluate(() => {
        window.failStore = false;
      });
      await page.reload();
      await page.waitForFunction(() => !document.querySelector("main")?.inert);
      await page.getByLabel("Search saved passages").fill("");
      await page.getByRole("button", { name: "Al-Baqarah 2:45" }).click();
      assert.equal(
        await page.getByLabel("Your private note").inputValue(),
        "Return to this before a difficult task.",
      );
      await page.getByLabel("Search saved passages").fill("");
      await page.getByLabel("Search the Quran").fill("patience");
      await page.getByRole("button", { name: "Search sources" }).click();
      await page
        .locator("#results button")
        .filter({ hasText: "Al-Baqarah 2:45" })
        .waitFor();
      await page
        .getByRole("button", { name: "Al-Baqarah 2:45" })
        .first()
        .click();
      assert.equal(
        await page.getByLabel("Your private note").inputValue(),
        "Return to this before a difficult task.",
      );
      await page.evaluate(() => {
        window.slowStore = true;
      });
      await page
        .getByLabel("Your private note")
        .fill("Updated while another save starts.");
      await page
        .getByRole("button", { name: "Save note" })
        .evaluate((button) => button.click());
      await page.getByRole("button", { name: "Al-Baqarah 2:153" }).click();
      await page
        .getByRole("button", { name: "Save passage" })
        .evaluate((button) => button.click());
      await page.getByText("Saved privately to Micro.").waitFor();
      await page.waitForFunction(async () => {
        const items = JSON.parse(
          (await window.testStoreGet()) || "[]",
        );
        return (
          items.some(
            (item) =>
              item.path === "/quran/2/45" &&
              item.note === "Updated while another save starts.",
          ) && items.some((item) => item.path === "/quran/2/153")
        );
      });
      await page.evaluate(async () => {
        window.slowStore = false;
      });
      await page.reload();
      await page.waitForFunction(() => !document.querySelector("main")?.inert);
      await page.getByLabel("Search saved passages").fill("");
      await page
        .locator("#saved button")
        .filter({ hasText: "Al-Baqarah 2:45" })
        .click();
      assert.equal(
        await page.getByLabel("Your private note").inputValue(),
        "Updated while another save starts.",
      );
      await page.getByRole("button", { name: "Al-Baqarah 2:153" }).click();
      assert.equal(
        await page.locator("#translation").textContent(),
        "Allah is truly with those who are patient.",
      );
      await page.getByLabel("Search the Quran").fill("patience");
      await page.getByRole("button", { name: "Search sources" }).click();
      await page
        .locator("#results button")
        .filter({ hasText: "Al-Baqarah 2:45" })
        .waitFor();
      await page.evaluate(() => {
        window.delayRead = true;
      });
      await page
        .locator("#results button")
        .filter({ hasText: "Al-Baqarah 2:45" })
        .evaluate((button) => button.click());
      await page
        .locator("#saved button")
        .filter({ hasText: "Al-Baqarah 2:153" })
        .click();
      await page
        .getByLabel("Your private note")
        .fill("Keep this draft on the latest selection.");
      await page.waitForTimeout(90);
      assert.equal(
        await page.locator("#reader-title").textContent(),
        "Al-Baqarah 2:153",
      );
      assert.equal(
        await page.getByLabel("Your private note").inputValue(),
        "Keep this draft on the latest selection.",
      );
      await page.evaluate(() => {
        window.delayRead = false;
        window.confirm = () => true;
      });
      await page
        .locator("#saved button")
        .filter({ hasText: "Al-Baqarah 2:45" })
        .click();
      await page
        .getByRole("button", { name: "Remove from study list" })
        .click();
      await page.getByText("Removed from your study list.").waitFor();
      await page
        .locator("#results button")
        .filter({ hasText: "Al-Baqarah 2:45" })
        .click();
      await page.evaluate(() => {
        window.slowStore = true;
        window.delayRead = true;
      });
      await page
        .getByRole("button", { name: "Save passage" })
        .evaluate((button) => button.click());
      await page
        .locator("#results button")
        .filter({ hasText: "Al-Baqarah 2:153" })
        .evaluate((button) => button.click());
      await page.waitForTimeout(100);
      assert.equal(
        await page.locator("#reader-title").textContent(),
        "Al-Baqarah 2:153",
      );
      await page.evaluate(() => {
        window.slowStore = false;
        window.delayRead = false;
        window.failSearch = true;
      });
      await page.getByLabel("Search the Quran").fill("gratitude");
      await page.getByRole("button", { name: "Search sources" }).click();
      await page.getByText("Knowledge service unavailable").waitFor();
      assert.equal(
        await page.getByRole("button", { name: "Al-Baqarah 2:45" }).count(),
        1,
      );
      await page.evaluate(async () => {
        const items = Array.from({ length: 100 }, (_, i) => ({
          path: `/quran/1/${i + 1}`,
          title: `Saved ${i + 1}`,
          reference: `Quran · 1:${i + 1}`,
          arabic: "ا",
          translation: "Text",
          commentary: "",
          note: `Note ${i + 1}`,
          savedAt: i + 1,
        }));
        await window.testStoreSet(JSON.stringify(items));
      });
      await page.reload();
      await page.waitForFunction(
        () =>
          !document.querySelector("main").inert &&
          document.querySelectorAll("#saved button").length === 100,
      );
      await page.getByLabel("Search the Quran").fill("patience");
      await page.getByRole("button", { name: "Search sources" }).click();
      await page
        .locator("#results button")
        .filter({ hasText: "Al-Baqarah 2:45" })
        .waitFor();
      await page
        .locator("#results button")
        .filter({ hasText: "Al-Baqarah 2:45" })
        .click();
      await page.getByRole("heading", { name: "Al-Baqarah 2:45" }).waitFor();
      await page.getByRole("button", { name: "Save passage" }).click();
      await page
        .getByText(
          "Your study list is full. Remove a passage before saving another.",
        )
        .waitFor();
      assert.deepEqual(
        await page.evaluate(async () => {
          const items = JSON.parse(await window.testStoreGet());
          return [items.length, items[0].note, items.at(-1).note];
        }),
        [100, "Note 1", "Note 100"],
      );
      await page.evaluate(() => window.testStoreSetFailGet(true));
      await page.reload();
      await page
        .getByText(
          "Your study list could not be loaded. Changes are paused so existing notes are not overwritten.",
        )
        .waitFor();
      assert(await page.locator("#reader").isHidden());
      assert.deepEqual(errors, []);
      await page.close();
    }
    console.log(
      "PASS: Quran Study source search/read, labelled fields, private reload, failed-write safety, removal and phone/desktop layout",
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
