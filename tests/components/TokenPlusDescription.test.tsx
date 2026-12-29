import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { createInstance } from "i18next";
import { I18nextProvider } from "react-i18next";
import en from "@/i18n/locales/en.json";
import zh from "@/i18n/locales/zh.json";
import { ApiKeySection } from "@/components/providers/forms/shared/ApiKeySection";

describe("TokenPlus description", () => {
  it("does not render the partner promotion introduction below the key input", async () => {
    // Fork removed partner promotion copy (and defaults to English), so
    // neither the English nor the Chinese TokenPlus introduction is shown;
    // only the API Key link remains.
    const i18n = createInstance();
    await i18n.init({ lng: "en", resources: { en: { translation: en } } });
    render(
      <I18nextProvider i18n={i18n}>
        <ApiKeySection
          value=""
          onChange={() => {}}
          category="aggregator"
          shouldShowLink
          websiteUrl="https://www.tokenplus.cn/workspace"
          partnerPromotionKey="tokenplus"
        />
      </I18nextProvider>,
    );
    expect(
      screen.queryByText(en.providerForm.partnerPromotion.tokenplus),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(zh.providerForm.partnerPromotion.tokenplus),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: new RegExp(en.providerForm.getApiKey) }),
    ).toHaveAttribute("href", "https://www.tokenplus.cn/workspace");
  });
});
