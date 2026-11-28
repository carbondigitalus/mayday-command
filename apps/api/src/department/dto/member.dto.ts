// NPM Modules
import { IsNotEmpty, IsUUID } from 'class-validator';

/** The body of `POST /department/member/:departmentID` and `DELETE /department/member/:departmentID`. */
export default class DepartmentMemberDTO {
    /** The platform admin or agent to add to, or remove from, the department. */
    @IsUUID()
    @IsNotEmpty()
    accountID: string;
}
