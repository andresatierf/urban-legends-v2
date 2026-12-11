/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_NoneInputs */

const en_teams_none = /** @type {(inputs: Teams_NoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No teams yet. Teams appear here as they are created.`)
};

const pt_teams_none = /** @type {(inputs: Teams_NoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ainda sem equipas. As equipas aparecem aqui à medida que são criadas.`)
};

/**
* | output |
* | --- |
* | "No teams yet. Teams appear here as they are created." |
*
* @param {Teams_NoneInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_none = /** @type {((inputs?: Teams_NoneInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_NoneInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_none(inputs)
	return en_teams_none(inputs)
});
export { teams_none as "teams.none" }