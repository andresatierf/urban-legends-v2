/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown>, name: NonNullable<unknown> }} Standings_Leadbehind1Inputs */

const en_standings_leadbehind1 = /** @type {(inputs: Standings_Leadbehind1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`, ${i?.count} point behind ${i?.name}`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`, ${i?.count} points behind ${i?.name}`);
	return /** @type {LocalizedString} */ ("standings.leadBehind");
};

const pt_standings_leadbehind1 = /** @type {(inputs: Standings_Leadbehind1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`, a ${i?.count} ponto de ${i?.name}`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`, a ${i?.count} pontos de ${i?.name}`);
	return /** @type {LocalizedString} */ ("standings.leadBehind");
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | ", {count} point behind {name}" |
* | "other" | ", {count} points behind {name}" |
*
* @param {Standings_Leadbehind1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const standings_leadbehind1 = /** @type {((inputs: Standings_Leadbehind1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Standings_Leadbehind1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_standings_leadbehind1(inputs)
	return en_standings_leadbehind1(inputs)
});
export { standings_leadbehind1 as "standings.leadBehind" }