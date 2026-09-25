/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Competition_CountInputs */

const en_competition_count = /** @type {(inputs: Competition_CountInputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} competition`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} competitions`);
	return /** @type {LocalizedString} */ ("competition.count");
};

const pt_competition_count = /** @type {(inputs: Competition_CountInputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} competição`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} competições`);
	return /** @type {LocalizedString} */ ("competition.count");
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} competition" |
* | "other" | "{count} competitions" |
*
* @param {Competition_CountInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const competition_count = /** @type {((inputs: Competition_CountInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Competition_CountInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_competition_count(inputs)
	return en_competition_count(inputs)
});
export { competition_count as "competition.count" }