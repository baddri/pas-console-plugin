import { K8sModel, K8sResourceKind } from '@openshift-console/dynamic-plugin-sdk';

export interface ComplianceCheckResultKind extends K8sResourceKind {
  apiVersion: 'compliance.openshift.io/v1alpha1';
  kind: 'ComplianceCheckResult';
  metadata: {
    name: string;
    namespace: string;
    uid: string;
    resourceVersion: string;
    generation: number;
    creationTimestamp: string;
    labels: {
      'compliance.openshift.io/check-severity': 'low' | 'medium' | 'high' | 'critical';
      'compliance.openshift.io/check-status': 'PASS' | 'FAIL' | 'MANUAL' | 'INFO' | 'INCONSISTENT';
      'compliance.openshift.io/suite': string;
    };
    annotations: Record<string, string>;
  };
  id: string;
  description: string;
  instructions: string;
  rationale: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  // status: 'PASS' | 'FAIL' | 'MANUAL' | 'INFO' | 'INCONSISTENT';
}

export const ComplianceCheckResultModel: K8sModel = {
  apiGroup: 'compliance.openshift.io',
  apiVersion: 'v1alpha1',
  kind: 'ComplianceCheckResult',
  plural: 'compliancecheckresults',
  namespaced: true,
  label: 'Compliance Check Result',
  labelPlural: 'Compliance Check Results',
  abbr: 'CCR',
};
