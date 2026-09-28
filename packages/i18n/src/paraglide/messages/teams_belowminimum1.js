/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ min: NonNullable<unknown>, needed: NonNullable<unknown> }} Teams_Belowminimum1Inputs */

const en_teams_belowminimum1 = /** @type {(inputs: Teams_Belowminimum1Inputs) => LocalizedString} */ (i) => {const neededPlural = registry.plural("en", i?.needed, {});
	if (neededPlural === "one") return /** @type {LocalizedString} */ (`Below the minimum of ${i?.min}: ${i?.needed} more needed`);
	if (neededPlural === "other") return /** @type {LocalizedString} */ (`Below the minimum of ${i?.min}: ${i?.needed} more needed`);
	return /** @type {LocalizedString} */ ("teams.belowMinimum");
};

const pt_teams_belowminimum1 = /** @type {(inputs: Teams_Belowminimum1Inputs) => LocalizedString} */ (i) => {const neededPlural = registry.plural("pt", i?.needed, {});
	if (neededPlural === "one") return /** @type {LocalizedString} */ (`Abaixo do mínimo de ${i?.min}: falta ${i?.needed}`);
	if (neededPlural === "other") return /** @type {LocalizedString} */ (`Abaixo do mínimo de ${i?.min}: faltam ${i?.needed}`);
	return /** @type {LocalizedString} */ ("teams.belowMinimum");
};

/**
* | neededPlural | output |
* | --- | --- |
* | "one" | "Below the minimum of {min}: {needed} more needed" |
* | "other" | "Below the minimum of {min}: {needed} more needed" |
*
* @param {Teams_Belowminimum1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_belowminimum1 = /** @type {((inputs: Teams_Belowminimum1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Belowminimum1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_belowminimum1(inputs)
	return en_teams_belowminimum1(inputs)
});
export { teams_belowminimum1 as "teams.belowMinimum" }