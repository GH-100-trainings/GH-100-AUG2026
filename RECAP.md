<style>
a {
    text-decoration: none;
    color: #464feb;
}
tr th, tr td {
    border: 1px solid #e6e6e6;
}
tr th {
    background-color: #f5f5f5;
}
</style>

# GH-100 Session Recap

Today we explored the fundamentals of GitHub administration and learned how organizations can manage source code, users, security, and automation at scale. The session focused on understanding GitHub from an administrator's perspective and how to apply governance without slowing down developer productivity.

## What We Learned

### 1. GitHub Administration Fundamentals

We learned about GitHub's hierarchy and administration model, including:

- Enterprise accounts
- Organizations
- Teams
- Repositories
- Permission management

A key takeaway was the principle of granting the right level of access to the right people while maintaining security and governance.

### 2. Managing Teams and Access

We reviewed how administrators can:

- Create and manage teams
- Assign repository permissions
- Synchronize users and groups from Microsoft Entra ID
- Manage onboarding and offboarding processes
- Audit repository access

This helps organizations reduce manual administration and ensure users only have the permissions they need.

**Real-world use case:**
A company with hundreds of developers can automatically grant access to repositories when employees join the Engineering department and automatically remove access when employees leave the organization.

### 3. GitHub Plans and Account Types

We explored the differences between:

- Personal accounts
- Organization accounts
- Enterprise accounts

We also reviewed the various GitHub plans and discussed when each is appropriate depending on the size and needs of an organization.

**Real-world use case:**
A startup may begin with Organization accounts, while a large enterprise requiring governance, compliance, and centralized security controls may choose GitHub Enterprise.

### 4. Identity and Access Management

We discussed enterprise-grade identity management capabilities including:

- SAML Single Sign-On (SSO)
- Multi-factor authentication
- SCIM provisioning
- Integration with corporate identity systems

These features help organizations improve security while simplifying the user lifecycle.

**Real-world use case:**
When a new employee joins a company, access to GitHub can be provisioned automatically through the organization's identity provider without manual administrator intervention.

### 5. GitHub Actions and Automation

We learned how GitHub Actions can automate development workflows such as:

- Building code
- Running tests
- Deploying applications
- Continuous Integration and Continuous Delivery (CI/CD)

Automation reduces repetitive work and increases consistency across development teams.

**Real-world use case:**
Every time a developer submits code, automated tests can run immediately, helping detect issues before deployment.

### 6. Security Best Practices

A significant portion of the session focused on securing repositories through:

- Branch protection
- Code scanning
- Secret scanning
- Dependabot
- Dependency management
- Security-first development practices ("Shift Left")

The goal is to identify risks as early as possible in the software development lifecycle.

**Real-world use case:**
If a developer accidentally commits an API key or password into a repository, GitHub's secret scanning capabilities can help detect the issue before it becomes a security incident.

### 7. Governance and Compliance

We discussed how enterprises can:

- Enforce policies
- Monitor activity through audit logs
- Maintain compliance requirements
- Apply organization-wide security standards

These capabilities enable large organizations to operate GitHub in a controlled and compliant manner.

# Key Takeaways

✅ GitHub is more than source control; it is an enterprise collaboration platform.

✅ Access management and identity integration are critical for security.

✅ Automation through GitHub Actions improves productivity and consistency.

✅ Security should be integrated into the development lifecycle from the beginning.

✅ Enterprise governance helps organizations scale safely and efficiently.

# Links Shared During the Session

### Course Resources

- Course Landing Page: [https://aka.ms/CourseGH-100](https://aka.ms/CourseGH-100)
- Study Guide: [https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/gh-100](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/gh-100)
- AI Transformation Leader Certification: [https://learn.microsoft.com/en-us/credentials/certifications/ai-transformation-leader/](https://learn.microsoft.com/en-us/credentials/certifications/ai-transformation-leader/?practice-assessment-type=certification)
- Microsoft Learn GitHub Training Catalog: [https://learn.microsoft.com/en-us/training/browse/?resource_type=course&terms=Github](https://learn.microsoft.com/en-us/training/browse/?resource_type=course&terms=Github)
- Module: Introduction to GitHub: [https://learn.microsoft.com/en-us/training/modules/introduction-to-github/](https://learn.microsoft.com/en-us/training/modules/introduction-to-github/)

### GitHub Fundamentals: Administration Basics and Product Features, Part 1 of 2

1. [**Lab 1: Exercise - A Guided Tour of GitHub (30 minutes)**](https://learn.microsoft.com/en-us/training/modules/introduction-to-github/6-guided-tour-of-github/?ns-enrollment-type=learningpath&ns-enrollment-id=learn.github.github-administration-products-1)
2. [**Lab 2: Exercise - Secure Your Repository's Supply Chain (15 minutes)**](https://learn.microsoft.com/en-us/training/modules/maintain-secure-repository-github/3-security-strategy-essentials/?ns-enrollment-type=learningpath&ns-enrollment-id=learn.github.github-administration-products-1)

### GitHub Fundamentals: Administration Basics and Product Features, Part 2 of 2

3. [**Lab 3: Change Commit History (20 minutes)**](https://learn.microsoft.com/en-us/training/modules/manage-sensitive-data-security-policies/5-exercise/?ns-enrollment-type=learningpath&ns-enrollment-id=learn.github.github-administration-products-2)
4. [**Lab 4: Exercise - Use a Repository Secret in a GitHub Actions Workflow (15 minutes)**](https://learn.microsoft.com/en-us/training/modules/manage-github-actions-enterprise/exercise/?ns-enrollment-type=learningpath&ns-enrollment-id=learn.github.github-administration-products-2)
5. [**Lab 5: Exercise - Publish to a GitHub Packages Registry (25 minutes)**](https://learn.microsoft.com/en-us/training/modules/github-actions-packages/3-exercise-github-packages-docker-registry/?ns-enrollment-type=learningpath&ns-enrollment-id=learn.github.github-administration-products-2)

### Recommended Next Learning

- GH-900: GitHub Foundations
- GH-300: GitHub Copilot
- GH-500: GitHub Advanced Security

# Action Items

1. Complete any remaining lab exercises as soon as possible.
2. Review the Microsoft Learn modules for reinforcement.
3. Practice repository administration in a non-production environment.
4. Explore GitHub Actions and security features hands-on.
5. Continue learning with GH-300, GH-500, or GH-900 based on your role and interests.
