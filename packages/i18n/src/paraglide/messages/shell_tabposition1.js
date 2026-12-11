/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ label: NonNullable<unknown>, position: NonNullable<unknown>, count: NonNullable<unknown> }} Shell_Tabposition1Inputs */

const en_shell_tabposition1 = /** @type {(inputs: Shell_Tabposition1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.label}, tab, ${i?.position} of ${i?.count}`)
};

const pt_shell_tabposition1 = /** @type {(inputs: Shell_Tabposition1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.label}, separador, ${i?.position} de ${i?.count}`)
};

/**
* | output |
* | --- |
* | "{label}, tab, {position} of {count}" |
*
* @param {Shell_Tabposition1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const shell_tabposition1 = /** @type {((inputs: Shell_Tabposition1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Shell_Tabposition1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_shell_tabposition1(inputs)
	return en_shell_tabposition1(inputs)
});
export { shell_tabposition1 as "shell.tabPosition" }