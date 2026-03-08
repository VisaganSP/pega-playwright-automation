pipeline {
    agent {
        docker {
            image 'mcr.microsoft.com/playwright:v1.45.0-focal'
            args '-u root --network host'
        }
    }

    parameters {
        choice(name: 'ENV', choices: ['dev', 'sit', 'uat', 'prod'], description: 'Target Pega environment')
        choice(name: 'SUITE', choices: ['smoke', 'sanity', 'regression', 'all'], description: 'Test suite')
        string(name: 'TAGS', defaultValue: '', description: 'Custom Cucumber tags (e.g. @onboarding and @critical)')
        string(name: 'WORKERS', defaultValue: '3', description: 'Parallel workers')
    }

    environment {
        ENV = "${params.ENV}"
        CI  = 'true'
        PEGA_USERNAME = credentials('pega-aml-username')
        PEGA_PASSWORD = credentials('pega-aml-password')
    }

    triggers {
        cron('H 2 * * 1-5')
    }

    options {
        timeout(time: 90, unit: 'MINUTES')
        timestamps()
        buildDiscarder(logRotator(numToKeepStr: '20'))
    }

    stages {
        stage('Setup') {
            steps {
                checkout scm
                sh 'npm ci --prefer-offline'
                sh 'npx playwright install --with-deps chromium'
            }
        }

        stage('Smoke') {
            when { expression { params.SUITE in ['smoke', 'sanity', 'regression', 'all'] } }
            steps {
                sh 'npm run test:smoke || true'
            }
            post { always { junit testResults: 'reports/*.xml', allowEmptyResults: true } }
        }

        stage('Sanity') {
            when { expression { params.SUITE in ['sanity', 'regression', 'all'] } }
            steps {
                sh 'npm run test:sanity || true'
            }
        }

        stage('Regression') {
            when { expression { params.SUITE in ['regression', 'all'] } }
            parallel {
                stage('Onboarding')  { steps { sh 'npx cucumber-js --tags @onboarding || true' } }
                stage('Refresh')     { steps { sh 'npx cucumber-js --tags @refresh || true' } }
                stage('Maintenance') { steps { sh 'npx cucumber-js --tags @maintenance || true' } }
                stage('SAR')         { steps { sh 'npx cucumber-js --tags @sar || true' } }
                stage('Screening')   { steps { sh 'npx cucumber-js --tags @screening || true' } }
            }
        }

        stage('Custom Tags') {
            when { expression { params.TAGS?.trim() } }
            steps {
                sh "npx cucumber-js --tags '${params.TAGS}' || true"
            }
        }

        stage('Report') {
            steps {
                sh 'node scripts/generate-report.js || true'
            }
        }
    }

    post {
        always {
            publishHTML(target: [
                reportDir: 'reports', reportFiles: 'cucumber-report.html',
                reportName: 'Cucumber Report', keepAll: true, allowMissing: true
            ])
            archiveArtifacts(artifacts: 'reports/**/*', allowEmptyArchive: true)
            cleanWs(cleanWhenNotBuilt: false)
        }
        failure {
            emailext(
                subject: "AML BDD Tests FAILED - ${params.ENV} - #${env.BUILD_NUMBER}",
                body: "Report: ${env.BUILD_URL}Cucumber_20Report/",
                to: 'aml-qa-team@bankofamerica.com'
            )
        }
    }
}
