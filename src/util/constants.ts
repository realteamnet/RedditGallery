// Reddit's comment HTML, rebuilt from an allowlist: no attributes survive except a safe href.
export const KEEP_TAGS = /^(A|P|BR|HR|EM|STRONG|B|I|DEL|S|SUP|SUB|CODE|PRE|BLOCKQUOTE|UL|OL|LI|H[1-6]|TABLE|THEAD|TBODY|TR|TH|TD)$/;

export const DROP_TAGS = /^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|TEMPLATE|NOSCRIPT|SVG|MATH|FORM|INPUT|BUTTON|SELECT|TEXTAREA)$/;
