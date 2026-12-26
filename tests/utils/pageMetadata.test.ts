import { Bible } from "@americanbible/api-bible-sdk";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getDemoBible } from "@/utils/getDemoBible";
import { bibleMetadata, searchMetadata } from "@/utils/pageMetadata";

//Titles read the demo Bible list, which would call the API
vi.mock("@/utils/getDemoBible", () => ({ getDemoBible: vi.fn() }));

const kjv = { name: "King James (Authorised) Version", abbreviation: "engKJV" };

describe("bibleMetadata", () => {
  beforeEach(() => {
    vi.mocked(getDemoBible).mockResolvedValue(kjv as Bible);
  });

  it("titles the page with its label and the Bible's abbreviation", async () => {
    expect(await bibleMetadata("de4e12af7f28f599-01", "GEN.1")).toEqual({
      title: "GEN.1 · engKJV",
    });
    expect(getDemoBible).toHaveBeenCalledWith("de4e12af7f28f599-01");
  });

  it("uses the Bible's name when there is no label", async () => {
    expect(await bibleMetadata("de4e12af7f28f599-01")).toEqual({
      title: "King James (Authorised) Version",
    });
  });

  it("uses the Bible's name when it has no abbreviation", async () => {
    vi.mocked(getDemoBible).mockResolvedValue({
      ...kjv,
      abbreviation: "",
    } as Bible);
    expect(await bibleMetadata("de4e12af7f28f599-01", "Books")).toEqual({
      title: "Books · King James (Authorised) Version",
    });
  });
});

describe("searchMetadata", () => {
  beforeEach(() => {
    vi.mocked(getDemoBible).mockResolvedValue(kjv as Bible);
  });

  it("leaves the page number off the first page", async () => {
    expect(await searchMetadata("de4e12af7f28f599-01", 0, "Aaron")).toEqual({
      title: "Search “Aaron” · engKJV",
    });
  });

  it("counts pages from 1", async () => {
    expect(await searchMetadata("de4e12af7f28f599-01", 1, "Aaron")).toEqual({
      title: "Search “Aaron”, page 2 · engKJV",
    });
  });
});
