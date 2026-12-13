/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Shell_Tabmyteam2Inputs */

const en_shell_tabmyteam2 = /** @type {(inputs: Shell_Tabmyteam2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`My team`)
};

const pt_shell_tabmyteam2 = /** @type {(inputs: Shell_Tabmyteam2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A minha equipa`)
};

/**
* | output |
* | --- |
* | "My team" |
*
* @param {Shell_Tabmyteam2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const shell_tabmyteam2 = /** @type {((inputs?: Shell_Tabmyteam2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Shell_Tabmyteam2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_shell_tabmyteam2(inputs)
	return en_shell_tabmyteam2(inputs)
});
export { shell_tabmyteam2 as "shell.tabMyTeam" }