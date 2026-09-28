/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_EditInputs */

const en_teams_edit = /** @type {(inputs: Teams_EditInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Edit team`)
};

const pt_teams_edit = /** @type {(inputs: Teams_EditInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Editar equipa`)
};

/**
* | output |
* | --- |
* | "Edit team" |
*
* @param {Teams_EditInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_edit = /** @type {((inputs?: Teams_EditInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_EditInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_edit(inputs)
	return en_teams_edit(inputs)
});
export { teams_edit as "teams.edit" }