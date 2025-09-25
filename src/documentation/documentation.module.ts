import { Module } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppConfigService } from '../config/config.service';

@Module({})
export class DocumentationModule {
  static setupSwagger(app: any, configService: AppConfigService) {
    if (configService.nodeEnv !== 'production') {
      const swagger = new DocumentBuilder()
        .setTitle('Conexa Movies API')
        .setDescription('Star Wars Movies Management API')
        .setVersion('1.0.0')
        .addBearerAuth(
          {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
            name: 'JWT',
            description: 'Enter JWT token obtained from signup or login',
            in: 'header',
          },
          'JWT-auth'
        )
        .addServer('http://localhost:3000', 'Development')
        .addServer('https://conexa-movies-api.onrender.com', 'Production')
        .addTag('auth', 'Authentication and Authorization')
        .addTag('users', 'User Management')
        .addTag('movies', 'Movie Management')
        .addTag('health', 'Health Check')
        .build();
        
      const doc = SwaggerModule.createDocument(app, swagger);
      SwaggerModule.setup('docs', app, doc, {
        swaggerOptions: {
          persistAuthorization: true,
          displayRequestDuration: true,
          docExpansion: 'list',
          filter: true,
          showRequestHeaders: true,
          showCommonExtensions: true,
          tryItOutEnabled: true,
          defaultModelsExpandDepth: 2,
          defaultModelExpandDepth: 2,
          displayOperationId: false,
          operationsSorter: 'alpha',
          tagsSorter: 'alpha',
        },
        customSiteTitle: 'Conexa Movies API',
        customfavIcon: 'https://conexa.ai/favicon.ico',
        customCss: `
          .swagger-ui .topbar { display: none }
          .swagger-ui .info .title { color: #1f2937; font-size: 2.5rem; font-weight: bold; }
          .swagger-ui .info .description { font-size: 1.1rem; line-height: 1.6; }
          .swagger-ui .scheme-container { 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
            padding: 15px; 
            border-radius: 8px; 
            margin: 15px 0; 
            color: white;
          }
          .swagger-ui .scheme-container .schemes-title { color: white; font-weight: bold; }
          .swagger-ui .opblock.opblock-post { border-color: #49cc90; }
          .swagger-ui .opblock.opblock-get { border-color: #61affe; }
          .swagger-ui .opblock.opblock-put { border-color: #fca130; }
          .swagger-ui .opblock.opblock-delete { border-color: #f93e3e; }
          .swagger-ui .opblock-summary { font-weight: 600; }
          .swagger-ui .response-col_status { font-weight: bold; }
          .swagger-ui .highlight-code { background: #f8f9fa; border-radius: 4px; }
          .swagger-ui .model-title { font-weight: bold; color: #1f2937; }
          .swagger-ui .prop-name { font-weight: 600; }
          .swagger-ui .prop-type { color: #6b7280; }
          .swagger-ui .response-col_description__inner p { margin: 0.5rem 0; }
          .swagger-ui .response-col_description__inner code { 
            background: #e5e7eb; 
            padding: 2px 6px; 
            border-radius: 3px; 
            font-size: 0.9em;
          }
        `,
        customJs: `
          window.addEventListener('load', function() {
            console.log('🚀 Auto-token extraction loaded');
            
            setTimeout(function() {
              const originalExecuteRequest = window.ui.getSystem().fn.executeRequest;
              
              window.ui.getSystem().fn.executeRequest = function(request) {
                return originalExecuteRequest.call(this, request).then(function(response) {
                  console.log('📡 Request executed:', request.url);
                  console.log('📨 Response received:', response);
                  
                  if (request.url && (request.url.includes('/auth/signup') || request.url.includes('/auth/login'))) {
                    console.log('🔍 Auth endpoint detected, checking for token...');
                    
                    try {
                      let responseBody;
                      if (typeof response.body === 'string') {
                        responseBody = JSON.parse(response.body);
                      } else {
                        responseBody = response.body;
                      }
                      
                      console.log('📋 Response body:', responseBody);
                      
                      let token = null;
                      if (responseBody.data && responseBody.data.access_token) {
                        token = responseBody.data.access_token;
                      } else if (responseBody.access_token) {
                        token = responseBody.access_token;
                      }
                      
                      if (token) {
                        console.log('🎫 Token found:', token);
                        
                        window.ui.authActions.authorize({
                          JWT_auth: {
                            name: 'JWT_auth',
                            schema: {
                              type: 'http',
                              scheme: 'bearer',
                              bearerFormat: 'JWT'
                            },
                            value: token
                          }
                        });
                        
                        const authButton = document.querySelector('.auth-btn-wrapper .btn.authorize');
                        if (authButton) {
                          authButton.style.backgroundColor = '#49cc90';
                          authButton.textContent = 'Authorized ✓';
                          
                          setTimeout(() => {
                            authButton.style.backgroundColor = '';
                            authButton.textContent = 'Authorize';
                          }, 5000);
                        }
                        
                        console.log('✅ Token automatically extracted and applied!');
                        
                        const notification = document.createElement('div');
                        notification.style.cssText = \`
                          position: fixed;
                          top: 20px;
                          right: 20px;
                          background: #49cc90;
                          color: white;
                          padding: 15px 20px;
                          border-radius: 8px;
                          z-index: 9999;
                          font-weight: bold;
                          box-shadow: 0 4px 12px rgba(0,0,0,0.3);
                        \`;
                        notification.textContent = '🔑 Token automatically applied!';
                        document.body.appendChild(notification);
                        
                        setTimeout(() => {
                          document.body.removeChild(notification);
                        }, 3000);
                        
                      } else {
                        console.log('❌ No token found in response');
                      }
                    } catch (e) {
                      console.error('❌ Error parsing response:', e);
                    }
                  }
                  return response;
                });
              };
            }, 1000);
            
            const style = document.createElement('style');
            style.textContent = \`
              .auth-btn-wrapper .btn.authorize {
                transition: all 0.3s ease;
              }
              .auth-btn-wrapper .btn.authorize:hover {
                transform: scale(1.05);
              }
            \`;
            document.head.appendChild(style);
          });
        `,
      });
    }
  }
}
