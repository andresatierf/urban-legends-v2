/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown>, fulfilled: NonNullable<unknown>, teamSize: NonNullable<unknown> }} Review_Previewindividual1Inputs */

const en_review_previewindividual1 = /** @type {(inputs: Review_Previewindividual1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`Approving awards ${i?.count} point (individual: ${i?.fulfilled} of ${i?.teamSize}).`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`Approving awards ${i?.count} points (individual: ${i?.fulfilled} of ${i?.teamSize}).`);
	return /** @type {LocalizedString} */ ("review.previewIndividual");
};

const pt_review_previewindividual1 = /** @type {(inputs: Review_Previewindividual1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`Aprovar atribui ${i?.count} ponto (individual: ${i?.fulfilled} de ${i?.teamSize}).`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`Aprovar atribui ${i?.count} pontos (individual: ${i?.fulfilled} de ${i?.teamSize}).`);
	return /** @type {LocalizedString} */ ("review.previewIndividual");
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "Approving awards {count} point (individual: {fulfilled} of {teamSize})." |
* | "other" | "Approving awards {count} points (individual: {fulfilled} of {teamSize})." |
*
* @param {Review_Previewindividual1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_previewindividual1 = /** @type {((inputs: Review_Previewindividual1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_Previewindividual1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_previewindividual1(inputs)
	return en_review_previewindividual1(inputs)
});
export { review_previewindividual1 as "review.previewIndividual" }