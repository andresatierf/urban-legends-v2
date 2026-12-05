/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Claimreview_Preview1Inputs */

const en_claimreview_preview1 = /** @type {(inputs: Claimreview_Preview1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`Approving awards ${i?.count} point.`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`Approving awards ${i?.count} points.`);
	return /** @type {LocalizedString} */ ("claimReview.preview");
};

const pt_claimreview_preview1 = /** @type {(inputs: Claimreview_Preview1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`Aprovar atribui ${i?.count} ponto.`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`Aprovar atribui ${i?.count} pontos.`);
	return /** @type {LocalizedString} */ ("claimReview.preview");
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "Approving awards {count} point." |
* | "other" | "Approving awards {count} points." |
*
* @param {Claimreview_Preview1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const claimreview_preview1 = /** @type {((inputs: Claimreview_Preview1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Claimreview_Preview1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_claimreview_preview1(inputs)
	return en_claimreview_preview1(inputs)
});
export { claimreview_preview1 as "claimReview.preview" }