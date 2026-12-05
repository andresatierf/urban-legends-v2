/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown>, fulfilled: NonNullable<unknown>, teamSize: NonNullable<unknown> }} Review_Previewgroup1Inputs */

const en_review_previewgroup1 = /** @type {(inputs: Review_Previewgroup1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`Approving awards ${i?.count} point (group: ${i?.fulfilled} of ${i?.teamSize}).`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`Approving awards ${i?.count} points (group: ${i?.fulfilled} of ${i?.teamSize}).`);
	return /** @type {LocalizedString} */ ("review.previewGroup");
};

const pt_review_previewgroup1 = /** @type {(inputs: Review_Previewgroup1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`Aprovar atribui ${i?.count} ponto (grupo: ${i?.fulfilled} de ${i?.teamSize}).`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`Aprovar atribui ${i?.count} pontos (grupo: ${i?.fulfilled} de ${i?.teamSize}).`);
	return /** @type {LocalizedString} */ ("review.previewGroup");
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "Approving awards {count} point (group: {fulfilled} of {teamSize})." |
* | "other" | "Approving awards {count} points (group: {fulfilled} of {teamSize})." |
*
* @param {Review_Previewgroup1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_previewgroup1 = /** @type {((inputs: Review_Previewgroup1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_Previewgroup1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_previewgroup1(inputs)
	return en_review_previewgroup1(inputs)
});
export { review_previewgroup1 as "review.previewGroup" }