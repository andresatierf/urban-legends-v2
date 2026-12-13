/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown>, fulfilled: NonNullable<unknown>, teamSize: NonNullable<unknown> }} Review_Previewgroup1Inputs */

const en_review_previewgroup1 = /** @type {(inputs: Review_Previewgroup1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	const countText = registry.number("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`Approving awards ${countText} point (group: ${i?.fulfilled} of ${i?.teamSize}).`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`Approving awards ${countText} points (group: ${i?.fulfilled} of ${i?.teamSize}).`);
	return /** @type {LocalizedString} */ ("review.previewGroup");
};

const pt_review_previewgroup1 = /** @type {(inputs: Review_Previewgroup1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	const countText = registry.number("pt", i?.count, {});
	if ((i?.count === 1 || i?.count === "1")) return /** @type {LocalizedString} */ (`Aprovar atribui ${countText} ponto (grupo: ${i?.fulfilled} de ${i?.teamSize}).`);
	return /** @type {LocalizedString} */ (`Aprovar atribui ${countText} pontos (grupo: ${i?.fulfilled} de ${i?.teamSize}).`)
	
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "Approving awards {countText} point (group: {fulfilled} of {teamSize})." |
* | "other" | "Approving awards {countText} points (group: {fulfilled} of {teamSize})." |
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