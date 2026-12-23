import selectApplicationCreateAPI from "../../../../components/Form/Item/apiSelectHelper";
import {
  applicationCreate,
  publicApplicationCreate,
} from "../../../../apiManager/services/applicationServices";
import {
  draftSubmit,
  publicDraftSubmit,
} from "../../../../apiManager/services/draftService";

describe("selectApplicationCreateAPI", () => {
  it("uses the authenticated draft submit API when an enabled draft exists", () => {
    expect(selectApplicationCreateAPI(true, true, true)).toBe(draftSubmit);
  });

  it("creates an authenticated application when no draft exists", () => {
    expect(selectApplicationCreateAPI(true, false, true)).toBe(applicationCreate);
  });

  it("uses the public draft submit API when an enabled draft exists", () => {
    expect(selectApplicationCreateAPI(false, true, true)).toBe(publicDraftSubmit);
  });

  it("creates a public application when no draft exists", () => {
    expect(selectApplicationCreateAPI(false, false, true)).toBe(
      publicApplicationCreate
    );
  });

  it("uses the regular application APIs when drafts are disabled", () => {
    expect(selectApplicationCreateAPI(true, false, false)).toBe(applicationCreate);
    expect(selectApplicationCreateAPI(false, false, false)).toBe(
      publicApplicationCreate
    );
  });
});
