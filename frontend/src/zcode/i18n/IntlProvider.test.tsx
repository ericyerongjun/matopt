import "../../../test/jsdom-env.mjs";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { ZCodeIntlProvider, useZCodeIntl } from "./IntlProvider.tsx";

function Label() { return <span>{useZCodeIntl().intl.formatMessage({ id: "common.loading" })}</span>; }

test("a catalog that is not loaded yet arrives after mounting and replaces the fallback", async (t) => {
    const host = document.createElement("div"); document.body.append(host);
    const root = createRoot(host);
    t.after(() => {
        act(() => root.unmount());
        host.remove();
    });

    act(() => root.render(<ZCodeIntlProvider initialLocale="zh-CN"><Label /></ZCodeIntlProvider>));
    assert.equal(host.textContent, "common.loading");

    const messages = await act(async () => (await import("./locales/zh-CN.js")).default);
    assert.equal(host.textContent, messages["common.loading"]);
});

test("message catalogs stay out of the provider's static imports", () => {
    assert.doesNotMatch(readFileSync(new URL("./IntlProvider.tsx", import.meta.url), "utf8"), /^import .* from "\.\/locales\//m);
});
