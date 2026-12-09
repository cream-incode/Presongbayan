import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type {
  VendorApplicationStatus,
  VendorDocumentKind,
} from "@/features/vendor/types";
import type { VendorApplicationInput } from "@/services/vendorApplications";

export type DemoRole = "customer" | "vendor" | "admin";
type DemoAccountStatus = "active" | "suspended";
type ReviewDecision = "verified" | "rejected" | "resubmission_required";

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: DemoRole;
  status: DemoAccountStatus;
  createdAt: string;
}

interface DemoDocument {
  kind: VendorDocumentKind;
  name: string;
  sizeBytes: number;
  selectedAt: string;
}

export interface DemoApplication {
  id: string;
  applicantUserId: string;
  status: VendorApplicationStatus;
  businessName: string;
  applicantName: string;
  contactNumber: string;
  marketName: string;
  city: string;
  stallNumber?: string;
  businessDescription?: string;
  document: DemoDocument;
  rejectionReason?: string;
  submittedAt: string;
  reviewedAt?: string;
}

export interface DemoActivity {
  id: string;
  actor: string;
  action: string;
  target: string;
  details: string;
  occurredAt: string;
}

interface DemoData {
  version: 1;
  users: DemoUser[];
  applications: DemoApplication[];
  activity: DemoActivity[];
}

interface DemoStoreValue {
  data: DemoData;
  selectedDemoUser: DemoUser | undefined;
  setSelectedDemoUserId: (userId: string) => void;
  submitApplication: (input: VendorApplicationInput) => void;
  resubmitApplication: (input: VendorApplicationInput) => void;
  reviewApplication: (
    applicationId: string,
    decision: ReviewDecision,
    reason?: string,
  ) => void;
  updateUser: (
    userId: string,
    changes: Partial<Pick<DemoUser, "role" | "status">>,
  ) => void;
  resetDemoData: () => void;
}

const STORAGE_KEY = "presyongbayan.demo.v1";

function makeInitialData(): DemoData {
  const now = new Date().toISOString();

  return {
    version: 1,
    users: [
      {
        id: "demo-user-001",
        name: "Ana Reyes",
        email: "ana.reyes@example.test",
        role: "customer",
        status: "active",
        createdAt: now,
      },
      {
        id: "demo-user-002",
        name: "Ramon Dela Cruz",
        email: "ramon.delacruz@example.test",
        role: "customer",
        status: "active",
        createdAt: now,
      },
      {
        id: "demo-user-003",
        name: "Liza Mendoza",
        email: "liza.mendoza@example.test",
        role: "vendor",
        status: "active",
        createdAt: now,
      },
      {
        id: "demo-user-004",
        name: "Demo Administrator",
        email: "admin@example.test",
        role: "admin",
        status: "active",
        createdAt: now,
      },
    ],
    applications: [],
    activity: [],
  };
}

function loadDemoData(): DemoData {
  if (typeof window === "undefined") return makeInitialData();

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return makeInitialData();

    const parsed: unknown = JSON.parse(stored);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "version" in parsed &&
      parsed.version === 1 &&
      "users" in parsed &&
      Array.isArray(parsed.users) &&
      "applications" in parsed &&
      Array.isArray(parsed.applications) &&
      "activity" in parsed &&
      Array.isArray(parsed.activity)
    ) {
      return parsed as DemoData;
    }
  } catch {
    // Corrupted or unavailable local data falls back to fresh demo data.
  }

  return makeInitialData();
}

const DemoStoreContext = createContext<DemoStoreValue | null>(null);

export function DemoStoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<DemoData>(loadDemoData);
  const [selectedDemoUserId, setSelectedDemoUserId] = useState(() => {
    try {
      return window.localStorage.getItem("presyongbayan.demo.identity.v1") ?? "demo-user-001";
    } catch {
      return "demo-user-001";
    }
  });
  const selectedDemoUser = data.users.find((user) => user.id === selectedDemoUserId);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // The demo remains usable for this session if browser storage is unavailable.
    }
  }, [data]);
  useEffect(() => {
    try {
      window.localStorage.setItem(
        "presyongbayan.demo.identity.v1",
        selectedDemoUserId,
      );
    } catch {
      // Identity selection remains available for this session.
    }
  }, [selectedDemoUserId]);

  const submitApplication = useCallback((input: VendorApplicationInput) => {
    const now = new Date().toISOString();
    const applicationId = `demo-app-${Date.now()}`;

    setData((current) => ({
      ...current,
      applications: [
        {
          id: applicationId,
          applicantUserId: selectedDemoUserId,
          status: "pending",
          businessName: input.businessName,
          applicantName: input.applicantName,
          contactNumber: input.contactNumber,
          marketName: input.marketName,
          city: input.city,
          stallNumber: input.stallNumber,
          businessDescription: input.businessDescription,
          document: {
            kind: input.documentKind,
            name: input.documentName,
            sizeBytes: input.documentSizeBytes,
            selectedAt: now,
          },
          submittedAt: now,
        },
        ...current.applications,
      ],
      activity: [
        {
          id: `demo-event-${Date.now()}`,
          actor: selectedDemoUser?.name ?? "Demo customer",
          action: "Submitted vendor application",
          target: applicationId,
          details: `Application for ${input.businessName}`,
          occurredAt: now,
        },
        ...current.activity,
      ],
    }));
  }, [selectedDemoUserId, selectedDemoUser?.name]);

  const resubmitApplication = useCallback((input: VendorApplicationInput) => {
    const now = new Date().toISOString();

    setData((current) => {
      const application = current.applications
        .filter((item) => item.applicantUserId === selectedDemoUserId)
        .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))[0];

      if (
        !application ||
        (application.status !== "rejected" &&
          application.status !== "resubmission_required")
      ) {
        return current;
      }

      return {
        ...current,
        applications: current.applications.map((item) =>
          item.id === application.id
            ? {
                ...item,
                status: "pending",
                businessName: input.businessName,
                applicantName: input.applicantName,
                contactNumber: input.contactNumber,
                marketName: input.marketName,
                city: input.city,
                stallNumber: input.stallNumber,
                businessDescription: input.businessDescription,
                document: {
                  kind: input.documentKind,
                  name: input.documentName,
                  sizeBytes: input.documentSizeBytes,
                  selectedAt: now,
                },
                rejectionReason: undefined,
                submittedAt: now,
                reviewedAt: undefined,
              }
            : item,
        ),
        activity: [
          {
            id: `demo-event-${Date.now()}`,
            actor: selectedDemoUser?.name ?? "Demo customer",
            action: "Resubmitted vendor application",
            target: application.id,
            details: `Updated application for ${input.businessName}`,
            occurredAt: now,
          },
          ...current.activity,
        ],
      };
    });
  }, [selectedDemoUserId, selectedDemoUser?.name]);

  const reviewApplication = useCallback(
    (applicationId: string, decision: ReviewDecision, reason = "") => {
      const now = new Date().toISOString();

      setData((current) => {
        const application = current.applications.find(
          (item) => item.id === applicationId,
        );
        if (!application) return current;
        if (
          (decision === "rejected" || decision === "resubmission_required") &&
          !reason.trim()
        ) {
          return current;
        }

        const updatedApplication: DemoApplication = {
          ...application,
          status: decision,
          rejectionReason: reason.trim() || undefined,
          reviewedAt: now,
        };

        return {
          ...current,
          applications: current.applications.map((item) =>
            item.id === applicationId ? updatedApplication : item,
          ),
          users:
            decision === "verified"
              ? current.users.map((user) =>
                  user.id === application.applicantUserId
                    ? { ...user, role: "vendor" as const }
                    : user,
                )
              : current.users,
          activity: [
            {
              id: `demo-event-${Date.now()}`,
              actor: "Demo administrator",
              action: `Marked application ${decision.replaceAll("_", " ")}`,
              target: applicationId,
              details: reason.trim() || application.businessName,
              occurredAt: now,
            },
            ...current.activity,
          ],
        };
      });
    },
    [],
  );

  const updateUser = useCallback(
    (
      userId: string,
      changes: Partial<Pick<DemoUser, "role" | "status">>,
    ) => {
      const now = new Date().toISOString();

      setData((current) => {
        const user = current.users.find((item) => item.id === userId);
        if (!user) return current;

        return {
          ...current,
          users: current.users.map((item) =>
            item.id === userId ? { ...item, ...changes } : item,
          ),
          activity: [
            {
              id: `demo-event-${Date.now()}`,
              actor: "Demo administrator",
              action: "Updated demo account",
              target: userId,
              details: `Updated ${user.name}`,
              occurredAt: now,
            },
            ...current.activity,
          ],
        };
      });
    },
    [],
  );

  const resetDemoData = useCallback(() => {
    setData(makeInitialData());
  }, []);

  const value = useMemo(
    () => ({
      data,
      submitApplication,
      resubmitApplication,
      reviewApplication,
      updateUser,
      resetDemoData,
      selectedDemoUser,
      setSelectedDemoUserId,
    }),
    [data, submitApplication, resubmitApplication, reviewApplication, updateUser, resetDemoData, selectedDemoUser],
  );

  return (
    <DemoStoreContext.Provider value={value}>
      {children}
    </DemoStoreContext.Provider>
  );
}

export function useDemoStore() {
  const context = useContext(DemoStoreContext);
  if (!context) {
    throw new Error("useDemoStore must be used inside DemoStoreProvider");
  }
  return context;
}



