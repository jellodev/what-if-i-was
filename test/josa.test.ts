import { describe, expect, it } from "vitest";
import { josa } from "../src/josa";

describe("josa", () => {
  it("chooses particles by final consonant", () => {
    expect(josa("시험 준비", "을/를")).toBe("시험 준비를");
    expect(josa("과정", "을/를")).toBe("과정을");
    expect(josa("꽃집", "이/가")).toBe("꽃집이");
    expect(josa("내 카페", "이/가")).toBe("내 카페가");
  });

  it("treats ㄹ batchim like a vowel for 으로/로", () => {
    expect(josa("수간호사", "으로/로")).toBe("수간호사로");
    expect(josa("견습공", "으로/로")).toBe("견습공으로");
    expect(josa("실장", "으로/로")).toBe("실장으로");
    expect(josa("디렉터", "으로/로")).toBe("디렉터로");
    expect(josa("도제 과정 수료생", "으로/로")).toBe("도제 과정 수료생으로");
  });
});
