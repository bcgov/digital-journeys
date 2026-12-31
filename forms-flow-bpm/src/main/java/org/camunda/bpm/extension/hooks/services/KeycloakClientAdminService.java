package org.camunda.bpm.extension.hooks.services;

import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import javax.ws.rs.ext.ContextResolver;
import org.jboss.resteasy.client.jaxrs.ResteasyClient;
import org.jboss.resteasy.client.jaxrs.ResteasyClientBuilder;
import org.springframework.stereotype.Service;

import org.keycloak.OAuth2Constants;
import org.keycloak.admin.client.Keycloak;
import org.keycloak.admin.client.KeycloakBuilder;

@Service
public class KeycloakClientAdminService {

  static Keycloak keycloak = null;

  public KeycloakClientAdminService() {
  }

  private static class KeycloakObjectMapperResolver implements ContextResolver<ObjectMapper> {
    private final ObjectMapper mapper;

    private KeycloakObjectMapperResolver(ObjectMapper mapper) {
      this.mapper = mapper;
    }

    @Override
    public ObjectMapper getContext(Class<?> type) {
      return mapper;
    }
  }

  private static ResteasyClient createKeycloakRestClient() {
    ObjectMapper mapper = new ObjectMapper();
    mapper.configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);

    ResteasyClientBuilder clientBuilder =
      (ResteasyClientBuilder) ResteasyClientBuilder.newBuilder();
    clientBuilder.register(new KeycloakObjectMapperResolver(mapper));
    return clientBuilder.build();
  }

  public static Keycloak getInstance(String keycloakUrl, String keycloakRealm, 
    String keycloakClientId, String keycloakClientSecret) {

    if(keycloak == null) {
      keycloak = KeycloakBuilder.builder()
        .serverUrl(keycloakUrl + "/auth")
        .realm(keycloakRealm)
        .grantType(OAuth2Constants.CLIENT_CREDENTIALS)
        .clientId(keycloakClientId)
        .clientSecret(keycloakClientSecret)
        .resteasyClient(createKeycloakRestClient())
        .build();
    }
    return keycloak;
  }
}