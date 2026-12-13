/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown>, name: NonNullable<unknown> }} Standings_Leadbehind1Inputs */

const en_standings_leadbehind1 = /** @type {(inputs: Standings_Leadbehind1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	const countText = registry.number("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`, ${countText} point behind ${i?.name}`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`, ${countText} points behind ${i?.name}`);
	return /** @type {LocalizedString} */ ("standings.leadBehind");
};

const pt_standings_leadbehind1 = /** @type {(inputs: Standings_Leadbehind1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	const countText = registry.number("pt", i?.count, {});
	if ((i?.count === 1 || i?.count === "1")) return /** @type {LocalizedString} */ (`, a ${countText} ponto de ${i?.name}`);
	return /** @type {LocalizedString} */ (`, a ${countText} pontos de ${i?.name}`)
	
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | ", {countText} point behind {name}" |
* | "other" | ", {countText} points behind {name}" |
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