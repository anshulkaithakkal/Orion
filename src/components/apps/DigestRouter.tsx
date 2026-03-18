import { useUser } from "@/contexts/UserContext";
import EODDigest from "./EODDigest";
import TeamReport from "./TeamReport";

const LEAD_ROLES = ["lead"];

const DigestRouter = () => {
  const { user } = useUser();
  const isLead = LEAD_ROLES.includes(user?.role || "");
  return isLead ? <TeamReport /> : <EODDigest />;
};

export default DigestRouter;
