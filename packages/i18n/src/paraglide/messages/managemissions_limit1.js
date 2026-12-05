/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Managemissions_Limit1Inputs */

const en_managemissions_limit1 = /** @type {(inputs: Managemissions_Limit1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} completion per team`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} completions per team`);
	return /** @type {LocalizedString} */ ("manageMissions.limit");
};

const pt_managemissions_limit1 = /** @type {(inputs: Managemissions_Limit1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} conclusão por equipa`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} conclusões por equipa`);
	return /** @type {LocalizedString} */ ("manageMissions.limit");
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} completion per team" |
* | "other" | "{count} completions per team" |
*
* @param {Managemissions_Limit1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const managemissions_limit1 = /** @type {((inputs: Managemissions_Limit1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Managemissions_Limit1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_managemissions_limit1(inputs)
	return en_managemissions_limit1(inputs)
});
export { managemissions_limit1 as "manageMissions.limit" }