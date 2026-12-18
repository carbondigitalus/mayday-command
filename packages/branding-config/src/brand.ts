/** The words of the brand: what the product and its maker are called. */
export interface Brand {
    /** Where people reach the maker by email. */
    contactEmail: string;
    /** What the product is, in one sentence. Search results and link previews show it. */
    description: string;
    /** The registered name of the company behind the product. */
    legalName: string;
    /** The product's name. */
    name: string;
}

/** The product's name, maker and description. Change these to rebrand the portal. */
export const brand: Brand = {
    contactEmail: 'hello@maydaycommand.com',
    description: 'Sign in to Mayday Command, the open-source help desk for teams that run their own stack.',
    legalName: 'Carbon Digital',
    name: 'Mayday Command'
};
