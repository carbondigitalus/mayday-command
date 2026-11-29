// NPM Modules
import { NextPageContext } from 'next';
import Error, { ErrorProps } from 'next/error';

/** The page's props: the HTTP status code to show. */
interface CustomErrorProps {
    statusCode: number;
}

/** The portal's error page, for errors Next.js doesn't route to a 404 or 500 page of its own. It shows Next's standard
 * error page for the status code. */
const CustomErrorComponent = (props: CustomErrorProps) => {
    return <Error statusCode={props.statusCode} />;
};

/** Reads the status code from the failed request, the same way Next's default error page does. */
CustomErrorComponent.getInitialProps = async (contextData: NextPageContext): Promise<ErrorProps> => {
    return Error.getInitialProps(contextData);
};

export default CustomErrorComponent;
