pipeline {

    agent {
        label 'rootless-docker'
    }

    options {
        disableConcurrentBuilds()
        skipDefaultCheckout(true)
        timestamps()
    }

    parameters {
        booleanParam(
            name: 'PUBLISH_IMAGES',
            defaultValue: true,
            description: 'Automatically publish Docker images'
        )
        booleanParam(
            name: 'DEPLOY_TO_AZURE',
            defaultValue: true,
            description: 'Automatically deploy MediPulse to Azure'
        )
        booleanParam(
            name: 'PROVISION_INFRASTRUCTURE',
            defaultValue: false,
            description: 'Run Terraform infrastructure provisioning'
        )
        booleanParam(
            name: 'AUTO_APPROVE_TERRAFORM',
            defaultValue: false,
            description: 'Automatically apply Terraform plan without manual approval'
        )
    }

    environment {
        GIT_REPO = 'https://github.com/shakila-adithya/MediPulse-pharmacy-management-system.git'
        GIT_BRANCH = 'feature/frontend-docker'

        GIT_CREDS_ID = ''

        FRONTEND_IMAGE = 'mahaweli/medipulse-frontend'
        BACKEND_IMAGE = 'mahaweli/medipulse-backend'
    }

    stages {

        // =========================================
        // STAGE 01 - CHECK ENVIRONMENT
        // =========================================

        stage('Check Environment') {
            steps {
                sh '''
                    set -e

                    echo "Checking Jenkins environment..."

                    whoami
                    git --version
                    docker --version
                    docker context show
                    docker info | grep -i rootless
                    docker compose version
                '''
            }
        }

        // =========================================
        // STAGE 02 - TERRAFORM INFRASTRUCTURE
        // =========================================

stage('Terraform Infrastructure') {

    when {
        expression {
            return params.PROVISION_INFRASTRUCTURE
        }
    }

    environment {
        ARM_USE_CLI = 'false'
        ARM_USE_AZUREAD = 'true'
        TF_IN_AUTOMATION = 'true'
    }

    steps {

        withCredentials([
            string(
                credentialsId: 'azure-client-id',
                variable: 'ARM_CLIENT_ID'
            ),
            string(
                credentialsId: 'azure-client-secret',
                variable: 'ARM_CLIENT_SECRET'
            ),
            string(
                credentialsId: 'azure-tenant-id',
                variable: 'ARM_TENANT_ID'
            ),
            string(
                credentialsId: 'azure-subscription-id',
                variable: 'ARM_SUBSCRIPTION_ID'
            )
        ]) {

            dir('/home/user/azure-devops-lab') {

                sh '''
                    set +x
                    set -e

                    echo "Initializing Terraform..."
                    terraform init -input=false \
                        -reconfigure \
                        -backend-config="use_cli=false"

                    echo "Validating Terraform..."
                    terraform validate

                    echo "Creating Terraform plan..."
                    umask 077
                    terraform plan -input=false \
                        -lock-timeout=60s \
                        -out=jenkins.tfplan
                '''

                script {
                    if (params.AUTO_APPROVE_TERRAFORM) {
                        echo 'Automatic Terraform approval enabled.'
                    } else {
                        timeout(time: 5, unit: 'MINUTES') {
                            input message: 'Approve Terraform infrastructure changes?',
                                  ok: 'Apply Terraform'
                        }
                    }
                }

                sh '''
                    set +x
                    set -e

                    echo "Applying approved Terraform plan..."
                    terraform apply -input=false \
                        -lock-timeout=60s \
                        jenkins.tfplan
                '''
            }
        }
    }

    post {
        always {
            sh 'rm -f /home/user/azure-devops-lab/jenkins.tfplan'
        }
    }
}

        // =========================================
        // STAGE 03 - GET MEDIPULSE SOURCE CODE
        // =========================================

        stage('Get Source Code') {
            steps {

                deleteDir()

                script {

                    if (env.GIT_CREDS_ID?.trim()) {

                        git branch: env.GIT_BRANCH,
                            credentialsId: env.GIT_CREDS_ID,
                            url: env.GIT_REPO

                    } else {

                        git branch: env.GIT_BRANCH,
                            url: env.GIT_REPO
                    }

                    env.COMMIT_ID = sh(
                        script: 'git rev-parse --short=12 HEAD',
                        returnStdout: true
                    ).trim()

                    env.IMAGE_TAG = "${env.BUILD_NUMBER}-${env.COMMIT_ID}"
                }

                sh '''
                    set -e

                    echo "MediPulse source code downloaded."

                    git log -1 --oneline
                    ls -la

                    test -f client/Dockerfile
                    test -f server/Dockerfile
                    test -f client/package-lock.json
                    test -f server/package-lock.json
                '''
            }
        }

        // =========================================
        // STAGE 04 - FRONTEND CODE QUALITY TEST
        // =========================================

        stage('Frontend Testing') {
            steps {
                sh '''
                    set -e

                    echo "Building frontend test environment..."

                    docker build --target build \
                        -t "$FRONTEND_IMAGE:ci-$IMAGE_TAG" \
                        ./client

                    echo "Running frontend lint checks..."

                    docker run --rm \
                        "$FRONTEND_IMAGE:ci-$IMAGE_TAG" \
                        npm run lint
                '''
            }
        }

        // =========================================
        // STAGE 05 - BUILD FRONTEND IMAGE
        // =========================================

        stage('Build Frontend Image') {
            steps {
                sh '''
                    set -e

                    echo "Building MediPulse frontend..."

                    docker build \
                        -t "$FRONTEND_IMAGE:$IMAGE_TAG" \
                        ./client

                    docker image inspect \
                        "$FRONTEND_IMAGE:$IMAGE_TAG" \
                        --format '{{.Id}}'
                '''
            }
        }

        // =========================================
        // STAGE 06 - BUILD BACKEND IMAGE
        // =========================================

        stage('Build Backend Image') {
            steps {
                sh '''
                    set -e

                    echo "Building MediPulse backend..."

                    docker build \
                        -t "$BACKEND_IMAGE:$IMAGE_TAG" \
                        ./server

                    docker image inspect \
                        "$BACKEND_IMAGE:$IMAGE_TAG" \
                        --format '{{.Id}}'
                '''
            }
        }

        // =========================================
        // STAGE 07 - BACKEND AUTOMATED TESTING
        // =========================================

        stage('Backend Testing') {
            steps {
                sh '''
                    set -e

                    echo "Running backend tests..."

                    docker run --rm \
                        --mount "type=bind,src=$PWD/server,dst=/source,readonly" \
                        "$BACKEND_IMAGE:$IMAGE_TAG" \
                        sh -ec 'cp -R /source/. /app/; npm test'
                '''
            }
        }

        // =========================================
        // STAGE 08 - VERIFY DOCKER IMAGES
        // =========================================

        stage('Verify Docker Images') {
            steps {
                sh '''
                    set -e

                    echo "Verifying frontend image..."

                    docker run --rm \
                        --add-host backend:127.0.0.1 \
                        "$FRONTEND_IMAGE:$IMAGE_TAG" \
                        nginx -t

                    echo "Verifying backend image..."

                    docker run --rm \
                        "$BACKEND_IMAGE:$IMAGE_TAG" \
                        node --version

                    echo "Available MediPulse images:"

                    docker image ls "$FRONTEND_IMAGE"
                    docker image ls "$BACKEND_IMAGE"

                    echo "Release tag: $IMAGE_TAG"
                '''
            }
        }

        // =========================================
        // STAGE 09 - PUSH IMAGES TO DOCKER HUB
        // =========================================

        stage('Push Images to Docker Hub') {

            when {
                expression {
                    return params.PUBLISH_IMAGES
                }
            }

            steps {

                withCredentials([
                    usernamePassword(
                        credentialsId: 'docker-hub-creds',
                        usernameVariable: 'DOCKER_USER',
                        passwordVariable: 'DOCKER_TOKEN'
                    )
                ]) {

                    sh '''
                        set +x
                        set -e

                        # Preserve the current Docker endpoint.
                        DOCKER_ENDPOINT=$(docker context inspect \
                            "$(docker context show)" \
                            --format '{{.Endpoints.docker.Host}}')

                        # Respect an explicitly configured Docker host.
                        DOCKER_ENDPOINT="${DOCKER_HOST:-$DOCKER_ENDPOINT}"

                        # Isolate Docker Hub credentials.
                        AUTH_DIR=$(mktemp -d)

                        trap 'rm -rf "$AUTH_DIR"' EXIT

                        unset DOCKER_CONTEXT
                        unset DOCKER_HOST

                        echo "Logging in to Docker Hub..."

                        printf '%s' "$DOCKER_TOKEN" | \
                            docker --config "$AUTH_DIR" \
                            --host "$DOCKER_ENDPOINT" login \
                            -u "$DOCKER_USER" \
                            --password-stdin

                        echo "Pushing frontend image..."

                        docker --config "$AUTH_DIR" \
                            --host "$DOCKER_ENDPOINT" push \
                            "$FRONTEND_IMAGE:$IMAGE_TAG"

                        echo "Pushing backend image..."

                        docker --config "$AUTH_DIR" \
                            --host "$DOCKER_ENDPOINT" push \
                            "$BACKEND_IMAGE:$IMAGE_TAG"

                        docker --config "$AUTH_DIR" logout

                        echo "Docker Hub publishing completed."
                    '''
                }
            }
        }
        // =========================================
        // STAGE 10 - DEPLOY TO AZURE
        // =========================================

        stage('Deploy to Azure') {

            when {
                expression {
                    return params.DEPLOY_TO_AZURE
                }
            }

            steps {

                script {
                    if (!params.PUBLISH_IMAGES) {
                        error('Enable PUBLISH_IMAGES before deployment.')
                    }
                }

                sshagent(credentials: ['medipulse-azure-ssh']) {

                    withCredentials([
                        string(
                            credentialsId: 'medipulse-vault-password',
                            variable: 'VAULT_PASSWORD'
                        )
                    ]) {

                      sh '''
                        set +x
                        set -e
                        umask 077

                        cd /home/user/azure-devops-lab/ansible

                        VAULT_FILE=$(mktemp)

                        trap 'rm -f "$VAULT_FILE"' EXIT

                        printf '%s\\n' "$VAULT_PASSWORD" > "$VAULT_FILE"
                        unset VAULT_PASSWORD

                        export ANSIBLE_SSH_ARGS="-o BatchMode=yes -o ControlMaster=no -o ControlPath=none -o ConnectTimeout=10"

                        echo "Checking Jenkins SSH Agent..."

                        ssh-add -l

                        echo "Checking Azure connectivity..."

                        timeout 60s ansible medipulse \
                            -i inventory.jenkins.ini \
                            -m ping \
                            -T 10

                        echo "Deploying MediPulse version: $IMAGE_TAG"

                        ansible-playbook \
                            -i inventory.jenkins.ini \
                            playbooks/deploy_medipulse.yml \
                            --vault-password-file "$VAULT_FILE" \
                            -e "medipulse_image_tag=$IMAGE_TAG" \
                            -e release_review_approved=true

                        echo "Azure deployment completed successfully."
                    '''

                    }
                }
            }
        }
        // =========================================
        // STAGE 11 - BUILD SUMMARY
        // =========================================

        stage('Build Summary') {
            steps {

                echo "MediPulse CI Pipeline Completed"

                echo "Git Commit: ${env.COMMIT_ID}"

                echo "Build Number: ${env.BUILD_NUMBER}"

                echo "Image Tag: ${env.IMAGE_TAG}"

                echo "Frontend: ${env.FRONTEND_IMAGE}:${env.IMAGE_TAG}"

                echo "Backend: ${env.BACKEND_IMAGE}:${env.IMAGE_TAG}"

                echo "Publishing requested: ${params.PUBLISH_IMAGES}"
            }
        }
    }

    // =============================================
    // POST BUILD ACTIONS
    // =============================================

    post {

        success {
            echo 'MediPulse pipeline completed successfully.'
        }

        failure {
            echo 'MediPulse pipeline failed. Check the failed stage logs.'
        }

        always {

            sh '''
                if [ -n "${IMAGE_TAG:-}" ]; then
                    docker image rm \
                        "$FRONTEND_IMAGE:ci-$IMAGE_TAG" || true
                fi
            '''

            echo 'Pipeline execution finished.'
        }
    }
}