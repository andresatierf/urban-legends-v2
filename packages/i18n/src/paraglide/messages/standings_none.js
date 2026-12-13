/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Standings_NoneInputs */

const en_standings_none = /** @type {(inputs: Standings_NoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No standings yet. Teams appear here, ranked by points, once they are created.`)
};

const pt_standings_none = /** @type {(inputs: Standings_NoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ainda sem classificação. As equipas aparecem aqui, ordenadas por pontos, assim que forem criadas.`)
};

/**
* | output |
* | --- |
* | "No standings yet. Teams appear here, ranked by points, once they are created." |
*
* @param {Standings_NoneInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const standings_none = /** @type {((inputs?: Standings_NoneInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Standings_NoneInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_standings_none(inputs)
	return en_standings_none(inputs)
});
export { standings_none as "standings.none" }