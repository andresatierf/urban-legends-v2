/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_CreateInputs */

const en_teams_create = /** @type {(inputs: Teams_CreateInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Create a Team`)
};

const pt_teams_create = /** @type {(inputs: Teams_CreateInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Criar uma Equipa`)
};

/**
* | output |
* | --- |
* | "Create a Team" |
*
* @param {Teams_CreateInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_create = /** @type {((inputs?: Teams_CreateInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_CreateInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_create(inputs)
	return en_teams_create(inputs)
});
export { teams_create as "teams.create" }