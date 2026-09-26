/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Shell_Tabmissions1Inputs */

const en_shell_tabmissions1 = /** @type {(inputs: Shell_Tabmissions1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Missions`)
};

const pt_shell_tabmissions1 = /** @type {(inputs: Shell_Tabmissions1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Missões`)
};

/**
* | output |
* | --- |
* | "Missions" |
*
* @param {Shell_Tabmissions1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const shell_tabmissions1 = /** @type {((inputs?: Shell_Tabmissions1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Shell_Tabmissions1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_shell_tabmissions1(inputs)
	return en_shell_tabmissions1(inputs)
});
export { shell_tabmissions1 as "shell.tabMissions" }